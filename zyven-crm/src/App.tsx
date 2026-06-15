import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import DashboardPage from './components/DashboardPage';
import ClientsPage from './components/ClientsPage';
import ProjectsPage from './components/ProjectsPage';
import InvoicesPage from './components/InvoicesPage';
import TasksPage from './components/TasksPage';
import FilesPage from './components/FilesPage';
import CalendarPage from './components/CalendarPage';
import NotificationsPage from './components/NotificationsPage';
import SettingsPage from './components/SettingsPage';
import AuthPage from './components/AuthPage';

// Types & Firebase Cloud SDK
import { Client, Project, Invoice, Task, CRMFile, CalendarEvent, Activity } from './types';
import { 
  collection, 
  setDoc, 
  doc, 
  deleteDoc, 
  onSnapshot,
  getDoc
} from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

export default function App() {
  
  // App primary States - Initialize completely empty for new user profiles
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [files, setFiles] = useState<CRMFile[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  
  // Layout Controls
  const [activeTab, setActiveTab] = useState('dashboard');
  const [accent, setAccent] = useState('sage'); // 'sage' | 'indigo' | 'cyan' | 'purple' | 'emerald'
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; role: string; uid?: string } | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

// Load accent and session from localStorage on startup, and subscribe to Firebase Auth state
  useEffect(() => {
    const savedAccent = localStorage.getItem('zyven_accent_theme');
    if (savedAccent) {
      setAccent(savedAccent);
    }

    const savedSession = localStorage.getItem('zyven_current_session');
    if (savedSession) {
      try {
        const user = JSON.parse(savedSession);
        setCurrentUser(user);
      } catch (e) {
        localStorage.removeItem('zyven_current_session');
      }
    }
    setCheckingSession(false);

    // Synchronize Firebase Auth state with currentUser session
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const savedSession = localStorage.getItem('zyven_current_session');
        let sessionData = savedSession ? JSON.parse(savedSession) : null;
        
        // Resolve user profile if not in localStorage or if mismatching uid
        if (!sessionData || sessionData.uid !== firebaseUser.uid) {
          try {
            const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
            if (userDoc.exists()) {
              const data = userDoc.data();
              sessionData = {
                uid: firebaseUser.uid,
                name: data.name || firebaseUser.displayName || 'Verified Specialist',
                email: firebaseUser.email || data.email,
                role: data.role || 'Specialist Partner'
              };
            } else {
              const isEmailAdmin = firebaseUser.email?.toLowerCase().includes('admin') || firebaseUser.email === 'skylofi23@gmail.com';
              sessionData = {
                uid: firebaseUser.uid,
                name: firebaseUser.displayName || 'Systems Operator',
                email: firebaseUser.email || '',
                role: isEmailAdmin ? 'Corporate Administrator' : 'Specialist Partner'
              };
              await setDoc(doc(db, 'users', firebaseUser.uid), {
                name: sessionData.name,
                email: sessionData.email,
                role: sessionData.role,
                phone: '+1 (555) 700-1200'
              });
            }
            localStorage.setItem('zyven_current_session', JSON.stringify(sessionData));
            setCurrentUser(sessionData);
          } catch (err) {
            console.error("Error setting session from Firebase user:", err);
          }
        }
      } else {
        // No firebase user is logged in. 
        // If the active session is a cloud user (not a local demo user), sign them out to maintain security.
        const savedSession = localStorage.getItem('zyven_current_session');
        if (savedSession) {
          try {
            const parsed = JSON.parse(savedSession);
            if (parsed && parsed.uid && !parsed.uid.startsWith('demo_user')) {
              setCurrentUser(null);
              localStorage.removeItem('zyven_current_session');
              resetToEmpty();
            }
          } catch (e) {
            // Save ignore
          }
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const isDemoMode = currentUser?.uid?.startsWith('demo_user') || false;

  const saveLocalValue = (key: string, value: any) => {
    if (currentUser?.uid) {
      localStorage.setItem(`zyven_${key}_${currentUser.uid}`, JSON.stringify(value));
    }
  };

  // Reactively sync data with Firestore subcollections (or Local Storage fallbacks for offline demo users)
  useEffect(() => {
    if (!currentUser?.uid) {
      resetToEmpty();
      return;
    }

    const uid = currentUser.uid;

    if (isDemoMode) {
      const localClients = localStorage.getItem(`zyven_clients_${uid}`);
      const localProjects = localStorage.getItem(`zyven_projects_${uid}`);
      const localInvoices = localStorage.getItem(`zyven_invoices_${uid}`);
      const localTasks = localStorage.getItem(`zyven_tasks_${uid}`);
      const localFiles = localStorage.getItem(`zyven_files_${uid}`);
      const localEvents = localStorage.getItem(`zyven_events_${uid}`);
      const localActivities = localStorage.getItem(`zyven_activities_${uid}`);

      setClients(localClients ? JSON.parse(localClients) : []);
      setProjects(localProjects ? JSON.parse(localProjects) : []);
      setInvoices(localInvoices ? JSON.parse(localInvoices) : []);
      setTasks(localTasks ? JSON.parse(localTasks) : []);
      setFiles(localFiles ? JSON.parse(localFiles) : []);
      setEvents(localEvents ? JSON.parse(localEvents) : []);

      const loadedActs: Activity[] = localActivities ? JSON.parse(localActivities) : [];
      loadedActs.sort((a, b) => b.id.localeCompare(a.id));
      setActivities(loadedActs);
      return;
    }

    const unsubscribes = [
      onSnapshot(collection(db, 'users', uid, 'clients'), (snapshot) => {
        const list: Client[] = [];
        snapshot.forEach(doc => list.push(doc.data() as Client));
        setClients(list);
      }, (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}/clients`)),

      onSnapshot(collection(db, 'users', uid, 'projects'), (snapshot) => {
        const list: Project[] = [];
        snapshot.forEach(doc => list.push(doc.data() as Project));
        setProjects(list);
      }, (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}/projects`)),

      onSnapshot(collection(db, 'users', uid, 'invoices'), (snapshot) => {
        const list: Invoice[] = [];
        snapshot.forEach(doc => list.push(doc.data() as Invoice));
        setInvoices(list);
      }, (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}/invoices`)),

      onSnapshot(collection(db, 'users', uid, 'tasks'), (snapshot) => {
        const list: Task[] = [];
        snapshot.forEach(doc => list.push(doc.data() as Task));
        setTasks(list);
      }, (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}/tasks`)),

      onSnapshot(collection(db, 'users', uid, 'files'), (snapshot) => {
        const list: CRMFile[] = [];
        snapshot.forEach(doc => list.push(doc.data() as CRMFile));
        setFiles(list);
      }, (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}/files`)),

      onSnapshot(collection(db, 'users', uid, 'events'), (snapshot) => {
        const list: CalendarEvent[] = [];
        snapshot.forEach(doc => list.push(doc.data() as CalendarEvent));
        setEvents(list);
      }, (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}/events`)),

      onSnapshot(collection(db, 'users', uid, 'activities'), (snapshot) => {
        const list: Activity[] = [];
        snapshot.forEach(doc => list.push(doc.data() as Activity));
        list.sort((a, b) => b.id.localeCompare(a.id));
        setActivities(list);
      }, (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}/activities`))
    ];

    return () => {
      unsubscribes.forEach(unsub => unsub());
    };
  }, [currentUser]);

  const handleLoginSuccess = (user: { name: string; email: string; role: string; uid?: string }) => {
    localStorage.setItem('zyven_current_session', JSON.stringify(user));
    setCurrentUser(user);
    if (user.uid) {
      logActivityForUid(user.uid, user.name, 'system', 'Security Access Granted', `Representative ${user.name} authenticated successfully.`);
    }
  };

  const resetToEmpty = () => {
    setClients([]);
    setProjects([]);
    setInvoices([]);
    setTasks([]);
    setFiles([]);
    setEvents([]);
    setActivities([]);
  };

  const handleLogout = () => {
    signOut(auth).catch(err => console.error("Error during Firebase Auth signOut:", err));
    setCurrentUser(null);
    localStorage.removeItem('zyven_current_session');
    resetToEmpty();
  };

  const handleAccentChange = (newAccent: string) => {
    setAccent(newAccent);
    localStorage.setItem('zyven_accent_theme', newAccent);
  };

  // Dedicated action logging utility
  const logActivity = async (type: Activity['type'], title: string, text: string) => {
    if (!currentUser?.uid) return;
    await logActivityForUid(currentUser.uid, currentUser.name, type, title, text);
  };

  const logActivityForUid = async (uid: string, operatorName: string, type: Activity['type'], title: string, text: string) => {
    const actId = 'act_' + Date.now();
    const newAct: Activity = {
      id: actId,
      type,
      title,
      description: text,
      timestamp: 'Just now',
      user: { 
        name: operatorName, 
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80' 
      }
    };

    if (uid.startsWith('demo_user')) {
      setActivities(prev => {
        const updated = [newAct, ...prev];
        localStorage.setItem(`zyven_activities_${uid}`, JSON.stringify(updated));
        return updated;
      });
      return;
    }

    try {
      await setDoc(doc(db, 'users', uid, 'activities', actId), newAct);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}/activities/${actId}`);
    }
  };

  // CLIENTS ACTIONS
  const handleAddClient = async (newClient: Client) => {
    if (!currentUser?.uid) return;

    if (isDemoMode) {
      setClients(prev => {
        const updated = [...prev, newClient];
        saveLocalValue('clients', updated);
        return updated;
      });
      await logActivity('client', 'New Client Record', `${newClient.name} representing ${newClient.company} has been added.`);
      return;
    }

    try {
      await setDoc(doc(db, 'users', currentUser.uid, 'clients', newClient.id), newClient);
      await logActivity('client', 'New Client Record', `${newClient.name} representing ${newClient.company} has been added.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}/clients/${newClient.id}`);
    }
  };

  const handleAddNote = async (clientId: string, noteContent: string) => {
    if (!currentUser?.uid) return;
    const clientDoc = clients.find(c => c.id === clientId);
    if (!clientDoc) return;

    const newNote = {
      id: 'note_' + Date.now(),
      author: currentUser.name,
      content: noteContent,
      createdAt: new Date().toISOString()
    };
    const updatedClient = {
      ...clientDoc,
      notes: [newNote, ...clientDoc.notes]
    };

    if (isDemoMode) {
      setClients(prev => {
        const updated = prev.map(c => c.id === clientId ? updatedClient : c);
        saveLocalValue('clients', updated);
        return updated;
      });
      await logActivity('client', 'Note Logged', `Logged business observation for client partner ${clientDoc.name}.`);
      return;
    }

    try {
      await setDoc(doc(db, 'users', currentUser.uid, 'clients', clientId), updatedClient);
      await logActivity('client', 'Note Logged', `Logged business observation for client partner ${clientDoc.name}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}/clients/${clientId}`);
    }
  };

  const handleDeleteClient = async (clientId: string) => {
    if (!currentUser?.uid) return;
    const clientName = clients.find(c => c.id === clientId)?.name || 'Account';

    if (isDemoMode) {
      setClients(prev => {
        const updated = prev.filter(c => c.id !== clientId);
        saveLocalValue('clients', updated);
        return updated;
      });
      await logActivity('client', 'Client Record Decommissioned', `Erase client dossier ${clientName} representing active business.`);
      return;
    }

    try {
      await deleteDoc(doc(db, 'users', currentUser.uid, 'clients', clientId));
      await logActivity('client', 'Client Record Decommissioned', `Erase client dossier ${clientName} representing active business.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${currentUser.uid}/clients/${clientId}`);
    }
  };

  // PROJECTS ACTIONS
  const handleAddProject = async (newProject: Project) => {
    if (!currentUser?.uid) return;

    if (isDemoMode) {
      setProjects(prev => {
        const updated = [...prev, newProject];
        saveLocalValue('projects', updated);
        return updated;
      });

      const targetClient = clients.find(c => c.id === newProject.clientId);
      if (targetClient) {
        const updatedClient = {
          ...targetClient,
          revenue: targetClient.revenue + newProject.budget
        };
        setClients(prev => {
          const updated = prev.map(c => c.id === targetClient.id ? updatedClient : c);
          saveLocalValue('clients', updated);
          return updated;
        });
      }
      await logActivity('project', 'Project Initiative Scheduled', `Initiated project scope "${newProject.name}" for client ${newProject.clientName}.`);
      return;
    }

    try {
      await setDoc(doc(db, 'users', currentUser.uid, 'projects', newProject.id), newProject);
      
      // Upgrade connected client revenue representation
      const targetClient = clients.find(c => c.id === newProject.clientId);
      if (targetClient) {
        const updatedClient = {
          ...targetClient,
          revenue: targetClient.revenue + newProject.budget
        };
        await setDoc(doc(db, 'users', currentUser.uid, 'clients', targetClient.id), updatedClient);
      }
      await logActivity('project', 'Project Initiative Scheduled', `Initiated project scope "${newProject.name}" for client ${newProject.clientName}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}/projects/${newProject.id}`);
    }
  };

  const handleUpdateMilestone = async (projectId: string, milestoneId: string, completed: boolean) => {
    if (!currentUser?.uid) return;
    const targetProj = projects.find(p => p.id === projectId);
    if (!targetProj) return;

    const updatedMilestones = targetProj.milestones.map(m => 
      m.id === milestoneId ? { ...m, status: (completed ? 'completed' : 'pending') as any } : m
    );

    // Calculate progress ratio
    const completedCount = updatedMilestones.filter(m => m.status === 'completed').length;
    const totalCount = updatedMilestones.length;
    const computedProgress = Math.round((completedCount / totalCount) * 100);

    const updatedProj = {
      ...targetProj,
      milestones: updatedMilestones,
      progress: computedProgress
    };

    if (isDemoMode) {
      setProjects(prev => {
        const updated = prev.map(p => p.id === projectId ? updatedProj : p);
        saveLocalValue('projects', updated);
        return updated;
      });
      await logActivity('project', 'Milestone Updated', `Toggled milestone completed state in program sync for "${targetProj.name}".`);
      return;
    }

    try {
      await setDoc(doc(db, 'users', currentUser.uid, 'projects', projectId), updatedProj);
      await logActivity('project', 'Milestone Updated', `Toggled milestone completed state in program sync for "${targetProj.name}".`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}/projects/${projectId}`);
    }
  };

  const handleUpdateProjectStatus = async (projectId: string, status: Project['status']) => {
    if (!currentUser?.uid) return;
    const targetProj = projects.find(p => p.id === projectId);
    if (!targetProj) return;

    const updatedProj = { ...targetProj, status };

    if (isDemoMode) {
      setProjects(prev => {
        const updated = prev.map(p => p.id === projectId ? updatedProj : p);
        saveLocalValue('projects', updated);
        return updated;
      });
      await logActivity('project', 'Project Status Updated', `Project "${targetProj.name}" set to state "${status.replace('_', ' ')}".`);
      return;
    }

    try {
      await setDoc(doc(db, 'users', currentUser.uid, 'projects', projectId), updatedProj);
      await logActivity('project', 'Project Status Updated', `Project "${targetProj.name}" set to state "${status.replace('_', ' ')}".`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}/projects/${projectId}`);
    }
  };

  // INVOICES ACTIONS
  const handleAddInvoice = async (newInvoice: Invoice) => {
    if (!currentUser?.uid) return;

    if (isDemoMode) {
      setInvoices(prev => {
        const updated = [...prev, newInvoice];
        saveLocalValue('invoices', updated);
        return updated;
      });
      await logActivity('invoice', 'Statement Generated', `Drafted pending invoice ${newInvoice.number} for client ${newInvoice.clientCompany}.`);
      return;
    }

    try {
      await setDoc(doc(db, 'users', currentUser.uid, 'invoices', newInvoice.id), newInvoice);
      await logActivity('invoice', 'Statement Generated', `Drafted pending invoice ${newInvoice.number} for client ${newInvoice.clientCompany}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}/invoices/${newInvoice.id}`);
    }
  };

  const handleMarkInvoicePaid = async (invoiceId: string) => {
    if (!currentUser?.uid) return;
    const targetInv = invoices.find(i => i.id === invoiceId);
    if (!targetInv) return;

    const updatedInv = { ...targetInv, status: 'paid' as any };

    if (isDemoMode) {
      setInvoices(prev => {
        const updated = prev.map(i => i.id === invoiceId ? updatedInv : i);
        saveLocalValue('invoices', updated);
        return updated;
      });
      await logActivity('invoice', 'Statement Paid & Cleared', `Successfully received payment clearance of $${targetInv.total} from ${targetInv.clientCompany}.`);
      return;
    }

    try {
      await setDoc(doc(db, 'users', currentUser.uid, 'invoices', invoiceId), updatedInv);
      await logActivity('invoice', 'Statement Paid & Cleared', `Successfully received payment clearance of $${targetInv.total} from ${targetInv.clientCompany}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}/invoices/${invoiceId}`);
    }
  };

  // TASKS (KANBAN) ACTIONS
  const handleAddTask = async (newTask: Task) => {
    if (!currentUser?.uid) return;

    if (isDemoMode) {
      setTasks(prev => {
        const updated = [...prev, newTask];
        saveLocalValue('tasks', updated);
        return updated;
      });
      await logActivity('task', 'Kanban Task Added', `Appended task asset "${newTask.title}" assignable of priority.`);
      return;
    }

    try {
      await setDoc(doc(db, 'users', currentUser.uid, 'tasks', newTask.id), newTask);
      await logActivity('task', 'Kanban Task Added', `Appended task asset "${newTask.title}" assignable of priority.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}/tasks/${newTask.id}`);
    }
  };

  const handleUpdateTaskStatus = async (taskId: string, newStatus: Task['status']) => {
    if (!currentUser?.uid) return;
    const targetTask = tasks.find(t => t.id === taskId);
    if (!targetTask) return;

    const updatedTask = { ...targetTask, status: newStatus };

    if (isDemoMode) {
      setTasks(prev => {
        const updated = prev.map(t => t.id === taskId ? updatedTask : t);
        saveLocalValue('tasks', updated);
        return updated;
      });
      await logActivity('task', 'Kanban Progress Promotion', `Task "${targetTask.title}" promote lane to "${newStatus.replace('_', ' ')}".`);
      return;
    }

    try {
      await setDoc(doc(db, 'users', currentUser.uid, 'tasks', taskId), updatedTask);
      await logActivity('task', 'Kanban Progress Promotion', `Task "${targetTask.title}" promote lane to "${newStatus.replace('_', ' ')}".`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}/tasks/${taskId}`);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!currentUser?.uid) return;

    if (isDemoMode) {
      setTasks(prev => {
        const updated = prev.filter(t => t.id !== taskId);
        saveLocalValue('tasks', updated);
        return updated;
      });
      return;
    }

    try {
      await deleteDoc(doc(db, 'users', currentUser.uid, 'tasks', taskId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${currentUser.uid}/tasks/${taskId}`);
    }
  };

  // FILES MANAGER ACTIONS
  const handleUploadFile = async (newCRMFile: CRMFile) => {
    if (!currentUser?.uid) return;

    if (isDemoMode) {
      setFiles(prev => {
        const updated = [...prev, newCRMFile];
        saveLocalValue('files', updated);
        return updated;
      });
      await logActivity('system', 'Shared Asset Uploaded', `Simulated asset deposit of size ${newCRMFile.size} into technical directories.`);
      return;
    }

    try {
      await setDoc(doc(db, 'users', currentUser.uid, 'files', newCRMFile.id), newCRMFile);
      await logActivity('system', 'Shared Asset Uploaded', `Simulated asset deposit of size ${newCRMFile.size} into technical directories.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}/files/${newCRMFile.id}`);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!currentUser?.uid) return;

    if (isDemoMode) {
      setFiles(prev => {
        const updated = prev.filter(f => f.id !== fileId);
        saveLocalValue('files', updated);
        return updated;
      });
      return;
    }

    try {
      await deleteDoc(doc(db, 'users', currentUser.uid, 'files', fileId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${currentUser.uid}/files/${fileId}`);
    }
  };

  // CALENDAR EVENTS ACTIONS
  const handleAddEvent = async (newEvent: CalendarEvent) => {
    if (!currentUser?.uid) return;

    if (isDemoMode) {
      setEvents(prev => {
        const updated = [...prev, newEvent];
        saveLocalValue('events', updated);
        return updated;
      });
      await logActivity('system', 'Calendar Booking Locked', `Corporate summit scheduled: "${newEvent.title}" on date ${newEvent.date}.`);
      return;
    }

    try {
      await setDoc(doc(db, 'users', currentUser.uid, 'events', newEvent.id), newEvent);
      await logActivity('system', 'Calendar Booking Locked', `Corporate summit scheduled: "${newEvent.title}" on date ${newEvent.date}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}/events/${newEvent.id}`);
    }
  };

  // ALERTS (NOTIFICATIONS) CLEAR ACTIONS
  const handleClearNotification = async (id: string) => {
    if (!currentUser?.uid) return;

    if (isDemoMode) {
      setActivities(prev => {
        const updated = prev.filter(act => act.id !== id);
        saveLocalValue('activities', updated);
        return updated;
      });
      return;
    }

    try {
      await deleteDoc(doc(db, 'users', currentUser.uid, 'activities', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${currentUser.uid}/activities/${id}`);
    }
  };

  const handleClearAllNotifications = async () => {
    if (!currentUser?.uid) return;

    if (isDemoMode) {
      setActivities([]);
      saveLocalValue('activities', []);
      return;
    }

    try {
      for (const act of activities) {
        await deleteDoc(doc(db, 'users', currentUser.uid, 'activities', act.id));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${currentUser.uid}/activities`);
    }
  };


  // Custom dynamically map themes to global wrapper classes!
  const getThemeClass = (currentTh: string) => {
    switch (currentTh) {
      case 'sage': return 'accent-sage-medium border-sage-medium/20 bg-sage-medium/5';
      case 'cyan': return 'accent-cyan border-cyan-500/20 bg-cyan-950/20';
      case 'purple': return 'accent-purple border-purple-500/20 bg-purple-950/20';
      case 'emerald': return 'accent-emerald border-emerald-500/20 bg-emerald-950/20';
      case 'rose': return 'accent-rose border-rose-500/20 bg-rose-950/20';
      default: return 'accent-sage-medium border-sage-medium/20 bg-sage-medium/5';
    }
  };

  const getGlowClasses = (currAccent: string) => {
    switch (currAccent) {
      case 'sage':
        return { top: 'bg-sage-medium/10', bottom: 'bg-sage-dark/10' };
      case 'cyan':
        return { top: 'bg-cyan-500/8', bottom: 'bg-blue-500/5' };
      case 'purple':
        return { top: 'bg-purple-500/8', bottom: 'bg-pink-500/5' };
      case 'emerald':
        return { top: 'bg-emerald-500/8', bottom: 'bg-teal-500/5' };
      case 'rose':
        return { top: 'bg-rose-500/8', bottom: 'bg-amber-500/5' };
      default:
        return { top: 'bg-indigo-500/8', bottom: 'bg-purple-500/5' };
    }
  };

  // Page switching router selection
  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardPage 
            clients={clients}
            projects={projects}
            invoices={invoices}
            activities={activities}
            onNavigate={setActiveTab}
          />
        );
      case 'clients':
        return (
          <ClientsPage 
            clients={clients}
            onAddClient={handleAddClient}
            onAddNote={handleAddNote}
            onDeleteClient={handleDeleteClient}
          />
        );
      case 'projects':
        return (
          <ProjectsPage 
            projects={projects}
            clients={clients.map(c => ({ id: c.id, name: c.name }))}
            onAddProject={handleAddProject}
            onUpdateMilestone={handleUpdateMilestone}
            onUpdateProjectStatus={handleUpdateProjectStatus}
          />
        );
      case 'invoices':
        return (
          <InvoicesPage 
            invoices={invoices}
            clients={clients.map(c => ({ name: c.name, company: c.company, email: c.email }))}
            onAddInvoice={handleAddInvoice}
            onMarkInvoicePaid={handleMarkInvoicePaid}
          />
        );
      case 'tasks':
        return (
          <TasksPage 
            tasks={tasks}
            onAddTask={handleAddTask}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            onDeleteTask={handleDeleteTask}
          />
        );
      case 'files':
        return (
          <FilesPage 
            files={files}
            onUploadFile={handleUploadFile}
            onDeleteFile={handleDeleteFile}
          />
        );
      case 'calendar':
        return (
          <CalendarPage 
            events={events}
            onAddEvent={handleAddEvent}
          />
        );
      case 'notifications':
        return (
          <NotificationsPage 
            notifications={activities}
            onClearNotification={handleClearNotification}
            onClearAllNotifications={handleClearAllNotifications}
          />
        );
      case 'settings':
        return (
          <SettingsPage 
            currentAccent={accent}
            onAccentChange={handleAccentChange}
            currentUser={currentUser}
            onUpdateUser={async (updatedUserProfile) => {
              const updatedSession = {
                ...updatedUserProfile,
                uid: currentUser?.uid
              };
              setCurrentUser(updatedSession);
              localStorage.setItem('zyven_current_session', JSON.stringify(updatedSession));
              
              if (currentUser?.uid && !isDemoMode) {
                try {
                  await setDoc(doc(db, 'users', currentUser.uid), {
                    name: updatedUserProfile.name,
                    email: updatedUserProfile.email.toLowerCase(),
                    role: updatedUserProfile.role,
                    phone: '+1 (555) 700-1200'
                  });
                } catch (err) {
                  handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}`);
                }
              }
            }}
          />
        );
      default:
        return (
          <div className="flex items-center justify-center py-20 text-slate-400">
            Navigation routing missing.
          </div>
        );
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-sage-slate text-slate-100 flex flex-col justify-center items-center font-sans">
        <div className="relative flex flex-col items-center">
          <div className="w-10 h-10 border-2 border-sage-medium/20 border-t-sage-light rounded-full animate-spin mb-4" />
          <span className="text-xs font-mono tracking-widest text-slate-450 uppercase text-slate-400">Verifying secure terminal...</span>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <AuthPage onLoginSuccess={handleLoginSuccess} />;
  }

  const glow = getGlowClasses(accent);

  return (
    <div className={`min-h-screen bg-sage-slate text-slate-150 flex overflow-hidden font-sans ${getThemeClass(accent)}`} id="zyven-app-root">
      
      {/* Absolute cosmic grid mesh and floating lights backdrop */}
      <div className="absolute inset-0 bg-neutral-950/20 pointer-events-none z-0" />
      <div className={`absolute top-0 right-0 w-[500px] h-[500px] ${glow.top} blur-[120px] rounded-full pointer-events-none z-0 transition-all duration-700`} />
      <div className={`absolute bottom-0 left-0 w-[500px] h-[500px] ${glow.bottom} blur-[120px] rounded-full pointer-events-none z-0 transition-all duration-700`} />

      {/* Visual Collapsible Sidebar component */}
      <Sidebar 
        activeTab={activeTab} 
        onNavigate={setActiveTab} 
        unacknowledgedAlerts={activities.length}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Main viewport panels */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        
        {/* Visual Top Navbar */}
        <Navbar 
          activeTab={activeTab} 
          onNavigate={setActiveTab} 
          notifications={activities}
          onClearNotification={handleClearNotification}
          currentUser={currentUser}
          onLogout={handleLogout}
        />

        {/* Core router display wrapper */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 select-none">
          <div className="max-w-6xl mx-auto pb-10">
            {renderTabContent()}
          </div>
        </main>
      </div>
    </div>
  );
}
