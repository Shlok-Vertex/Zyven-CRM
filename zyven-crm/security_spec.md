# Firebase Security Specification & TDD Test Plan

This document defines the high-integrity constraints, security assertions, and rigorous test coverage for our Firestore database, following the Eight Pillars of Hardened Security.

## 1. Data Invariants & Zero-Trust Assertions

1. **Path Isolation / Sandbox Invariant**: Every CRUD operation under `/users/{userId}/...` must strictly map to the authenticated caller's identity (where `request.auth.uid == userId`). No user may traverse, read, or modify database state belonging to another user.
2. **Deterministic Role Assignment**: Users cannot self-escalate or self-assert structural RBAC attributes (e.g. `role`) during profile creation or update.
3. **Type and Size Hardening**: Every property must adhere to strict type-safety checks (e.g. `is string`, `is number`, `is map`) accompanied by rigid size limits to prevent "Denial of Wallet" memory exhaustion attacks.
4. **Temporal Consistency**: Timestamp fields such as `createdAt` and `updatedAt` cannot trust local client inputs. They must match the absolute server timestamp: `request.time`.
5. **No Orphaned Sub-Resources**: All subsidiary entities that reference parental identities must check for relational integrity during creation.

---

## 2. The "Dirty Dozen" Rogue Payloads (Exploit Testing Vectors)

Below are the 12 malicious payloads designed to attempt to break the rules of Identity, Integrity, State, and Budget. All of these payloads must raise a `PERMISSION_DENIED` error when executed by the designated attackers.

### Exploit Vector 1: Profile Privilege Escalation (Self-Assigned Admin Role)
* **Target**: `/users/attacker_uid`
* **Actor**: `attacker_uid` (Authenticated non-admin)
* **Attack Payload**:
  ```json
  {
    "email": "attacker@competitor.com",
    "name": "Malicious Attacker",
    "role": "Corporate Administrator",
    "phone": "+1 (555) 999-9999"
  }
  ```
* **Security Assertion**: Prevent non-administrators from self-assigning high-audit administrator roles during profile setup.

### Exploit Vector 2: Resource ID Poisoning (Injection Attack)
* **Target**: `/users/victim_uid/clients/malicious-id%0D%0Anew_line`
* **Actor**: `victim_uid` (Authenticated user)
* **Attack Payload**:
  ```json
  {
    "id": "malicious-id\r\nnew_line",
    "name": "Junk Client",
    "company": "Shadow Org",
    "status": "lead"
  }
  ```
* **Security Assertion**: Rejects resource write where the document ID contains injection syntax or fails regex `^[a-zA-Z0-9_\-]+$`.

### Exploit Vector 3: Client Revenue Manipulation (Float Poisoning)
* **Target**: `/users/victim_uid/clients/client123`
* **Actor**: `victim_uid` (Authenticated user)
* **Attack Payload**:
  ```json
  {
    "id": "client123",
    "name": "Regular Client",
    "company": "Valid Corp",
    "status": "active",
    "revenue": -99999999.99
  }
  ```
* **Security Assertion**: Reject numeric floating point variables that go below valid ranges (minimum revenue must be `0`).

### Exploit Vector 4: Project Progress Overrun (Boundary Range Attack)
* **Target**: `/users/victim_uid/projects/proj456`
* **Actor**: `victim_uid` (Authenticated user)
* **Attack Payload**:
  ```json
  {
    "id": "proj456",
    "name": "Super Project",
    "clientId": "client123",
    "status": "in_progress",
    "progress": 150
  }
  ```
* **Security Assertion**: Blocks updates attempting to assign progress percentages outside the logical boundary `[0, 100]`.

### Exploit Vector 5: Invoice Payment Hijacking (State Shortcutting)
* **Target**: `/users/victim_uid/invoices/inv789`
* **Actor**: `victim_uid` (Authenticated user)
* **Attack Payload**:
  ```json
  {
    "id": "inv789",
    "number": "INV-001",
    "clientName": "Test Client",
    "status": "paid",
    "total": 5000
  }
  ```
* **Security Assertion**: Normal client-side users cannot transition invoices directly to `paid` status without routing through the proper validation payment flow (e.g. strict field update gates).

### Exploit Vector 6: Task Assignee Spoofing (PII / Identity Leak)
* **Target**: `/users/victim_uid/tasks/task999`
* **Actor**: `victim_uid` (Authenticated user)
* **Attack Payload**:
  ```json
  {
    "id": "task999",
    "title": "Stolen Homework",
    "status": "todo",
    "priority": "high",
    "assignee": {
      "name": "Arbitrary Stranger",
      "avatar": "https://attacker.secret/pic.jpg",
      "isAdmin": true
    }
  }
  ```
* **Security Assertion**: Prevents task assignments containing unauthorized schema additions or system identity overrides.

### Exploit Vector 7: CRM File Category Corruption (Enum Injection)
* **Target**: `/users/victim_uid/files/file777`
* **Actor**: `victim_uid` (Authenticated user)
* **Attack Payload**:
  ```json
  {
    "id": "file777",
    "name": "confidential.pdf",
    "size": "2MB",
    "category": "malware_script"
  }
  ```
* **Security Assertion**: Restricts category strings to the exact whitelisted set: `['document', 'image', 'sheet', 'contract']`.

### Exploit Vector 8: Calendar Event Temporal Injection (Denial of Service)
* **Target**: `/users/victim_uid/events/evt111`
* **Actor**: `victim_uid` (Authenticated user)
* **Attack Payload**:
  ```json
  {
    "id": "evt111",
    "title": "Meeting with Attacker",
    "date": "9999-99-99",
    "type": "meeting"
  }
  ```
* **Security Assertion**: Blocks invalid calendar dates or strings exceeding size limits.

### Exploit Vector 9: Cross-Tenant History Injection (System Log Spoofing)
* **Target**: `/users/victim_uid/activities/act888`
* **Actor**: `attacker_uid` (Different tenant)
* **Attack Payload**:
  ```json
  {
    "id": "act888",
    "type": "system",
    "title": "Backdoor Installed",
    "description": "Exploit executed successfully.",
    "timestamp": "Just now"
  }
  ```
* **Security Assertion**: Users from outside the local tenant sandbox path must have zero read or write access.

### Exploit Vector 10: Orphaned Project Creation (Broken Relational Invariant)
* **Target**: `/users/victim_uid/projects/proj333`
* **Actor**: `victim_uid` (Authenticated user)
* **Attack Payload**:
  ```json
  {
    "id": "proj333",
    "name": "Orphaned Scope",
    "clientId": "non-existent-client-id",
    "status": "planning"
  }
  ```
* **Security Assertion**: Intercepts creations where the referenced parent object does not reside in the user's registry.

### Exploit Vector 11: Bulk Document Scraping (PII Leak)
* **Target**: `/users/victim_uid/clients`
* **Actor**: `unauthenticated` / `anonymous` / `attacker_uid`
* **Attack Payload**: Bulk query `getDocs()` or `list`
* **Security Assertion**: Requires strict authentication where `request.auth != null` and restricts listings exclusively to the resource holder.

### Exploit Vector 12: Terminal State Lock Re-writing (Completed Status Tampering)
* **Target**: `/users/victim_uid/projects/completed_proj`
* **Actor**: `victim_uid` (Attempting to modify closed budget)
* **Attack Payload**:
  ```json
  {
    "budget": 20000
  }
  ```
  *(Modifying fields on a project whose status is already 'completed')*
* **Security Assertion**: Prevents editing or updating client-controlled project specifications once finalized and committed.

---

## 3. Security Unit Test Plan (`firestore.rules.test.ts`)

A mock typescript validation suite checking the behavior of the rules under load:

```typescript
import { assertFails, assertSucceeds, initializeTestEnvironment, RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { readFileSync } from 'fs';

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'demo-zyven-crm',
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
      host: 'localhost',
      port: 8080,
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

describe('Zyven CRM Firestore Security Fortress Tests', () => {
  test('Exploit-01: Admin Privilege Escalation on Register must be blocked', async () => {
    const context = testEnv.authenticatedContext('attacker_uid');
    const db = context.firestore();
    const maliciousDoc = db.doc('users/attacker_uid');
    await assertFails(maliciousDoc.set({
      email: 'attacker@competitor.com',
      name: 'Malicious Attacker',
      role: 'Corporate Administrator',
      phone: '+1 (555) 999-9999'
    }));
  });

  test('Exploit-02: Document ID Injection Attack must fail regex checks', async () => {
    const context = testEnv.authenticatedContext('victim_uid');
    const db = context.firestore();
    const badDoc = db.doc('users/victim_uid/clients/malicious-id\r\nnew_line');
    await assertFails(badDoc.set({
      id: 'malicious-id\r\nnew_line',
      name: 'Junk Client',
      company: 'Shadow Org',
      status: 'lead'
    }));
  });

  test('Exploit-09: Cross-tenant modification on workspace activities must be blocked', async () => {
    const context = testEnv.authenticatedContext('attacker_uid');
    const db = context.firestore();
    const crossDoc = db.doc('users/victim_uid/activities/act888');
    await assertFails(crossDoc.set({
      id: 'act888',
      type: 'system',
      title: 'Backdoor Installed',
      description: 'Exploit executed successfully.',
      timestamp: 'Just now'
    }));
  });
});
```
