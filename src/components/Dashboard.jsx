import { lazy, Suspense, useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { FileText, MessageSquare, Layers, Target, BarChart3, Map, Network, Brain, RefreshCw, BookOpen, X, AlertTriangle, Globe, Clock, CheckCircle2, Search, Send, ChevronDown, RotateCcw, ChevronsLeft, ChevronsRight, Trash2, Mic, MicOff, Pencil, Tag, Folder } from "lucide-react";
import ProfileView from "./ProfileView.jsx";
import QuizView from "./QuizView.jsx";
import QuizResultsView from "./QuizResultsView.jsx";
import FlashcardsView from "./FlashcardsView.jsx";
import StudyRoadmapView from "./StudyRoadmapView.jsx";
import LogoutModal from "./LogoutModal.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import "./Dashboard.css";
import DocumentPreviewModal from "./DocumentPreviewModal.jsx";
import CustomSelect from "./CustomSelect.jsx";
import KnowledgeGraphView from "./KnowledgeGraphView.jsx";
import StudentCommandCenter from "./StudentCommandCenter.jsx";

const StudyAnalyticsDashboard = lazy(() => import("./StudyAnalyticsDashboard.jsx"));

// ─── Sub-Components ──────────────────────────────────────────────────────────




function SidebarNav({ activeTab, setActiveTab, onRequestLogout }) {
  const [expanded, setExpanded] = useState(() => {
    try {
      const saved = localStorage.getItem("studymind_sidebar_expanded");
      return saved === "true";
    } catch {
      return false;
    }
  });

  const toggleExpanded = () => {
    setExpanded((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("studymind_sidebar_expanded", String(next));
      } catch {}
      return next;
    });
  };

  const { userEmail } = useAuth();
  const getDisplayName = () => {
    if (!userEmail) return "Student User";
    const userScoped = localStorage.getItem(`studymind_user_name_${userEmail}`);
    if (userScoped && userScoped.trim()) return userScoped.trim();

    const saved = localStorage.getItem("studymind_user_name");
    const cachedEmail = localStorage.getItem("studymind_cached_email");
    if (saved && saved.trim() && cachedEmail === userEmail) return saved.trim();

    return userEmail.split("@")[0];
  };
  const getInitialLetter = () => {
    const name = getDisplayName();
    return (name || userEmail || "U")[0].toUpperCase();
  };
  const [initial, setInitial] = useState(getInitialLetter);
  const [displayName, setDisplayName] = useState(getDisplayName);

  useEffect(() => {
    const handleUpdate = () => {
      setInitial(getInitialLetter());
      setDisplayName(getDisplayName());
    };
    window.addEventListener("studymind_profile_updated", handleUpdate);
    return () => window.removeEventListener("studymind_profile_updated", handleUpdate);
  }, [userEmail]);

  const navItems = [
    { id: "documents", icon: FileText, label: "Documents" },
    { id: "chat", icon: MessageSquare, label: "AI Chat" },
    { id: "flashcards", icon: Layers, label: "Flashcards" },
    { id: "quiz", icon: Target, label: "Quiz" },
    { id: "results", icon: BarChart3, label: "Results" },
    { id: "analytics", icon: BarChart3, label: "Analytics" },
    { id: "roadmap", icon: Map, label: "Study Roadmap" },
    { id: "graph", icon: Network, label: "Knowledge Graph" },
  ];

  return (
    <aside className={`sidebar-nav ${expanded ? "expanded" : ""}`}>
      {/* Logo + Brand */}
      <div className="sidebar-logo-area">
        <div className="sidebar-logo-badge">
          <Brain className="logo-icon" size={26} strokeWidth={2.25} />
        </div>
        <span className="sidebar-brand-name">StudyMind AI</span>
      </div>

      {/* Navigation Items */}
      <nav className="sidebar-nav-items">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`nav-btn ${activeTab === item.id ? "active" : ""}`}
            onClick={() => setActiveTab(item.id)}
            title={item.label}
          >
            <span className="nav-icon"><item.icon size={20} strokeWidth={2} /></span>
              <span className="nav-label">{item.label}</span>
              <span className="nav-tooltip">{item.label}</span>
            {activeTab === item.id && (
              <span className="nav-indicator"></span>
            )}
          </button>
        ))}
      </nav>

      {/* Bottom: User + Logout */}
      <div className="sidebar-bottom">
        <div
          className={`sidebar-user ${activeTab === "profile" || activeTab === "settings" ? "active-profile" : ""}`}
          onClick={() => setActiveTab("profile")}
          style={{ cursor: "pointer" }}
          title={`Profile: ${displayName}`}
        >
          <div
            className={`user-avatar-circle ${activeTab === "profile" || activeTab === "settings" ? "active-profile-avatar" : ""}`}
            style={{ position: "relative" }}
          >
            {initial}
            <span className="nav-tooltip">Profile</span>
          </div>
          <div className="sidebar-user-meta">
            <span className="sidebar-user-name">{displayName}</span>
            <span className="sidebar-user-email">{userEmail}</span>
          </div>
        </div>
        <button
          className="logout-icon-btn"
          onClick={onRequestLogout}
          title="Logout"
          type="button"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
      </div>

      {/* Collapse / Expand toggle — pinned to the bottom as a full-width row,
          styled consistently in both collapsed and expanded states */}
      <button
        className="sidebar-collapse-btn"
        onClick={toggleExpanded}
        title={expanded ? "Collapse sidebar" : "Expand sidebar"}
        type="button"
      >
        {expanded ? <ChevronsLeft size={16} /> : <ChevronsRight size={16} />}
        <span className="collapse-btn-label">Collapse</span>
      </button>
    </aside>
  );
}

function TopBar({ activeTab, onNavigate }) {
  const { userEmail } = useAuth();
  const getInitialName = () => {
    if (!userEmail) return "Student User";
    const userScoped = localStorage.getItem(`studymind_user_name_${userEmail}`);
    if (userScoped && userScoped.trim()) return userScoped.trim();

    const saved = localStorage.getItem("studymind_user_name");
    const cachedEmail = localStorage.getItem("studymind_cached_email");
    if (saved && saved.trim() && cachedEmail === userEmail) return saved.trim();

    return userEmail.split("@")[0];
  };
  const [displayName, setDisplayName] = useState(getInitialName);

  useEffect(() => {
    const handleUpdate = () => {
      setDisplayName(getInitialName());
    };
    window.addEventListener("studymind_profile_updated", handleUpdate);
    return () => window.removeEventListener("studymind_profile_updated", handleUpdate);
  }, [userEmail]);

  const initial = (displayName || userEmail || "U")[0].toUpperCase();

  const pageTitles = {
    documents: {
      title: "Your Dashboard",
      subtitle: "Upload, manage, and interact with your study materials",
    },
    chat: {
      title: "AI Assistant",
      subtitle: "Ask questions about your uploaded study materials",
    },
    flashcards: {
      title: "AI Flashcards",
      subtitle: "Active recall study cards to test and reinforce your knowledge",
    },
    quiz: {
      title: "Quiz",
      subtitle: "Test your knowledge with AI-generated quizzes",
    },
    results: {
      title: "Quiz Results",
      subtitle: "View your quiz history and track your progress",
    },
    analytics: {
      title: "Study Analytics",
      subtitle: "Track quiz performance, flashcard mastery, and study streaks",
    },
    roadmap: {
      title: "Study Roadmap",
      subtitle: "Your personalised learning path based on your quiz results and study materials",
    },
    graph: {
      title: "Knowledge Graph",
      subtitle: "Visualize connections between concepts in your materials",
    },
    profile: {
      title: "Profile",
      subtitle: "Manage your account settings and preferences",
    },
    settings: {
      title: "Profile",
      subtitle: "Manage your account settings and preferences",
    },
  };

  const { title, subtitle } = pageTitles[activeTab] || pageTitles.documents;

  return (
    <header className="top-bar">
      <div className="top-bar-info">
        <h1 className="top-bar-title">{title}</h1>
        <p className="top-bar-subtitle">{subtitle}</p>
      </div>
      <div className="top-bar-right" style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <ThemeToggle />
        <button
          type="button"
          className={`user-badge ${activeTab === "profile" || activeTab === "settings" ? "active-tab" : ""}`}
          onClick={() => onNavigate && onNavigate("profile")}
          title={`Profile: ${displayName}`}
          aria-label="User Profile"
        >
          <div className="user-badge-avatar">
            {initial}
          </div>
          <span className="user-badge-name">
            {displayName}
          </span>
        </button>
      </div>
    </header>
  );
}

function DocumentsView({
  onAskAboutDocument,
  onNavigate,
  onLaunchQuiz,
  onLaunchFlashcards,
  onLaunchRoadmap,
}) {
  const { token, handle401, userEmail } = useAuth();
  const { showToast } = useToast();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [fileToDelete, setFileToDelete] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadMsg, setUploadMsg] = useState("");
  const [uploadStatus, setUploadStatus] = useState("");
  const [previewId, setPreviewId] = useState(null);
  const [documentMetadata, setDocumentMetadata] = useState(() => {
    if (!userEmail) return {};
    try {
      return JSON.parse(localStorage.getItem(`studymind_document_metadata_${userEmail}`) || "{}");
    } catch (err) {
      console.error("Could not read saved document metadata", err);
      return {};
    }
  });
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [editingFile, setEditingFile] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [editingTags, setEditingTags] = useState("");
  const [editingFolder, setEditingFolder] = useState("");

  // Per-document Action Loading and Error Tracking
  const [actionLoading, setActionLoading] = useState({});
  const [actionError, setActionError] = useState({});

  // Flashcards Topic Selection Modal State
  const [topicModalFile, setTopicModalFile] = useState(null);
  const [topicModalList, setTopicModalList] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState("");
  const [customTopicInput, setCustomTopicInput] = useState("");
  const [cardCountChoice, setCardCountChoice] = useState(5);
  const [difficultyChoice, setDifficultyChoice] = useState("medium");
  const [isModalGenerating, setIsModalGenerating] = useState(false);

  // Search, Filter & Sort
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [folderFilter, setFolderFilter] = useState("All");
  const [sortOption, setSortOption] = useState("Newest");

  const API_BASE = import.meta.env.VITE_API_BASE_URL;
  const metadataStorageKey = `studymind_document_metadata_${userEmail || "anonymous"}`;

  useEffect(() => {
    if (!userEmail) {
      setDocumentMetadata({});
      return;
    }
    try {
      setDocumentMetadata(JSON.parse(localStorage.getItem(metadataStorageKey) || "{}"));
    } catch (err) {
      console.error("Could not read saved document metadata", err);
      setDocumentMetadata({});
    }
  }, [metadataStorageKey, userEmail]);

  const getDocCleanTopic = (file) => {
    if (!file) return "Study Material";
    const name = file.filename || "";
    const withoutExt = name.replace(/\.[^/.]+$/, "");
    return withoutExt.replace(/[_-]/g, " ").replace(/\s+/g, " ").trim() || "Study Material";
  };

  const clearActionError = (fileId) => {
    setActionError((prev) => {
      const next = { ...prev };
      delete next[fileId];
      return next;
    });
  };

  const handleGenerateDocQuiz = async (file) => {
    const fileId = file.id;
    const topic = getDocCleanTopic(file);
    const docId = file.document_id || file.id;

    clearActionError(fileId);
    setActionLoading((prev) => ({
      ...prev,
      [fileId]: { action: "quiz", message: `Generating your quiz from ${file.filename}...` },
    }));

    try {
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/generate-quiz`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          topic: topic,
          question_count: 5,
          quiz_type: "mcq",
          document_id: docId,
        }),
      });

      if (handle401(res)) return;
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || errData.message || "Failed to generate quiz");
      }

      const data = await res.json();
      if (!data.success && !data.questions) {
        throw new Error(data.message || "Quiz generation failed");
      }

      showToast(`Quiz generated from ${file.filename}!`, "success");
      if (onLaunchQuiz) {
        onLaunchQuiz({
          quizId: data.quiz_id || "",
          questions: data.questions || [],
          topic: topic,
          document_id: docId,
          filename: file.filename,
        });
      } else if (onNavigate) {
        onNavigate("quiz");
      }
    } catch (err) {
      setActionError((prev) => ({
        ...prev,
        [fileId]: {
          action: "quiz",
          message: "Something went wrong — try again",
          detail: err.message,
        },
      }));
      showToast(`Quiz error: ${err.message || "Something went wrong — try again"}`, "error");
    } finally {
      setActionLoading((prev) => {
        const next = { ...prev };
        delete next[fileId];
        return next;
      });
    }
  };

  const handleOpenFlashcardTopics = async (file) => {
    const fileId = file.id;
    const docId = file.document_id || file.id;
    const cleanTopic = getDocCleanTopic(file);

    clearActionError(fileId);
    setActionLoading((prev) => ({
      ...prev,
      [fileId]: { action: "flashcards", message: `Analyzing topics in ${file.filename}...` },
    }));

    try {
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/flashcards/extract-document-topics`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          document_id: docId,
          filename: file.filename,
        }),
      });

      if (handle401(res)) return;
      if (!res.ok) {
        throw new Error("Could not analyze document topics");
      }

      const data = await res.json();
      const topics = (data.topics && data.topics.length > 0) ? data.topics : [cleanTopic];
      setTopicModalList(topics);
      setSelectedTopic(topics[0] || cleanTopic);
      setCustomTopicInput("");
      setCardCountChoice(5);
      setDifficultyChoice("medium");
      setTopicModalFile(file);
    } catch (err) {
      // Fallback: provide structured default topics if extraction fails
      const fallbackTopics = [
        `Overview & Core Definitions`,
        `Key Principles of ${cleanTopic}`,
        `Practical Mechanisms & Applications`,
        `Advanced Concepts & Review`,
      ];
      setTopicModalList(fallbackTopics);
      setSelectedTopic(fallbackTopics[0]);
      setCustomTopicInput("");
      setCardCountChoice(5);
      setDifficultyChoice("medium");
      setTopicModalFile(file);
    } finally {
      setActionLoading((prev) => {
        const next = { ...prev };
        delete next[fileId];
        return next;
      });
    }
  };

  const handleConfirmGenerateFlashcards = async () => {
    if (!topicModalFile) return;
    const file = topicModalFile;
    const fileId = file.id;
    const docId = file.document_id || file.id;
    const topicToUse = (customTopicInput.trim() || selectedTopic || getDocCleanTopic(file)).trim();

    setIsModalGenerating(true);

    try {
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/generate-flashcards`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          topic: topicToUse,
          num_cards: parseInt(cardCountChoice) || 5,
          difficulty: difficultyChoice,
          document_id: docId,
        }),
      });

      if (handle401(res)) return;
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || errData.message || "Failed to generate flashcards");
      }

      const data = await res.json();
      if (!data.cards || data.cards.length === 0) {
        throw new Error(data.detail || "No flashcards generated");
      }

      showToast(`Generated ${data.cards.length} flashcards for "${topicToUse}"!`, "success");
      setTopicModalFile(null);

      if (onLaunchFlashcards) {
        onLaunchFlashcards({
          cards: data.cards,
          topic: topicToUse,
          document_id: docId,
          filename: file.filename,
        });
      } else if (onNavigate) {
        onNavigate("flashcards");
      }
    } catch (err) {
      showToast(`Flashcards error: ${err.message || "Something went wrong — try again"}`, "error");
      setActionError((prev) => ({
        ...prev,
        [fileId]: {
          action: "flashcards",
          message: "Something went wrong — try again",
          detail: err.message,
        },
      }));
    } finally {
      setIsModalGenerating(false);
    }
  };

  const handleGenerateDocRoadmap = async (file) => {
    const fileId = file.id;
    const topic = getDocCleanTopic(file);
    const docId = file.document_id || file.id;

    clearActionError(fileId);
    setActionLoading((prev) => ({
      ...prev,
      [fileId]: { action: "roadmap", message: `Generating your study roadmap from ${file.filename}...` },
    }));

    try {
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/roadmap/generate-from-doc`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          document_id: docId,
          filename: file.filename,
          topic: topic,
        }),
      });

      if (handle401(res)) return;
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || errData.message || "Failed to generate roadmap");
      }

      const data = await res.json();
      showToast(`Roadmap generated for ${file.filename}!`, "success");
      if (onLaunchRoadmap) {
        onLaunchRoadmap({
          next_steps: data.next_steps || [],
          subject: data.subject || `Study Roadmap: ${topic}`,
          document_id: docId,
          filename: file.filename,
        });
      } else if (onNavigate) {
        onNavigate("roadmap");
      }
    } catch (err) {
      setActionError((prev) => ({
        ...prev,
        [fileId]: {
          action: "roadmap",
          message: "Something went wrong — try again",
          detail: err.message,
        },
      }));
      showToast(`Roadmap error: ${err.message || "Something went wrong — try again"}`, "error");
    } finally {
      setActionLoading((prev) => {
        const next = { ...prev };
        delete next[fileId];
        return next;
      });
    }
  };

  const handleActionRetry = (file, action) => {
    if (action === "quiz") handleGenerateDocQuiz(file);
    else if (action === "flashcards") handleOpenFlashcardTopics(file);
    else if (action === "roadmap") handleGenerateDocRoadmap(file);
  };


  function fetchUploads(isSilent = false) {
    if (!isSilent) {
      setLoading(true);
      setError("");
    }
    fetch(`${API_BASE}/uploads`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (handle401(res)) return;
        if (!res.ok) throw new Error("Failed to fetch uploads");
        return res.json();
      })
      .then((data) => {
        if (data) setFiles(data);
        if (!isSilent) setLoading(false);
      })
      .catch((err) => {
        if (!isSilent) setError(err.message);
        if (!isSilent) setLoading(false);
      });
  }

  function handleUpload() {
    if (!selectedFile) {
      setUploadMsg("Please choose a file first.");
      setUploadStatus("error");
      showToast("Please choose a file first.", "error");
      return;
    }

    const ALLOWED_UPLOAD_EXTENSIONS = [
      ".pdf",
      ".docx",
      ".doc",
      ".txt",
      ".md",
      ".csv",
      ".xlsx",
      ".xls",
      ".pptx",
      ".ppt",
    ];
    const fileNameLower = selectedFile.name.toLowerCase();
    const isSupported = ALLOWED_UPLOAD_EXTENSIONS.some((ext) => fileNameLower.endsWith(ext));
    if (!isSupported) {
      const msg =
        "Supported formats: PDF (.pdf), Word (.docx, .doc), Text (.txt), Markdown (.md), Excel (.csv, .xlsx), PowerPoint (.pptx, .ppt).";
      setUploadMsg(msg);
      setUploadStatus("error");
      showToast(msg, "error");
      return;
    }

    const MAX_SIZE = 50 * 1024 * 1024;
    if (selectedFile.size > MAX_SIZE) {
      const msg = "File size exceeds the 50MB limit.";
      setUploadMsg(msg);
      setUploadStatus("error");
      showToast(msg, "error");
      return;
    }

    setUploading(true);
    setUploadMsg("");

    const formData = new FormData();
    formData.append("file", selectedFile);

    fetch(`${API_BASE}/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    })
      .then(async (res) => {
        if (handle401(res)) return;
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.detail || "Upload failed");
        }
        return res.json();
      })
      .then((data) => {
        if (!data) return;
        setUploadMsg(`"${selectedFile.name}" uploaded successfully! Processing started...`);
        setUploadStatus("success");
        showToast(`"${selectedFile.name}" uploaded successfully!`, "success");
        setSelectedFile(null);
        fetchUploads(true);
      })
      .catch((err) => {
        const errorText = err.message === "Failed to fetch"
          ? "Network error — failed to upload file. Please check your connection."
          : (err.message || "Something went wrong.");
        setUploadMsg(errorText);
        setUploadStatus("error");
        showToast(errorText, "error");
      })
      .finally(() => {
        setUploading(false);
      });
  }

  function handleDelete(uploadId, filename) {
    setDeletingId(uploadId);
    fetch(`${API_BASE}/uploads/${uploadId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (handle401(res)) return;
        if (!res.ok) throw new Error("Failed to delete file");
        setFiles((prev) => prev.filter((f) => f.id !== uploadId));
        setSelectedIds((prev) => prev.filter((id) => id !== uploadId));
        const nextMetadata = { ...documentMetadata };
        delete nextMetadata[uploadId];
        setDocumentMetadata(nextMetadata);
        try {
          localStorage.setItem(metadataStorageKey, JSON.stringify(nextMetadata));
        } catch (err) {
          console.error("Could not update saved document metadata after deletion", err);
          showToast("Document deleted, but its saved details could not be updated.", "error");
          return;
        }
        showToast(`"${filename}" deleted`, "success");
      })
      .catch((err) => {
        setError(err.message);
        showToast(err.message || "Failed to delete file", "error");
      })
      .finally(() => {
        setDeletingId(null);
      });
  }

  function openDocumentEditor(file) {
    const metadata = documentMetadata[file.id] || {};
    setEditingFile(file);
    setEditingName(metadata.name || file.filename);
    setEditingTags((metadata.tags || []).join(", "));
    setEditingFolder(metadata.folder || "");
  }

  function saveDocumentMetadata() {
    if (!editingFile || !editingName.trim()) {
      showToast("Document name cannot be empty.", "error");
      return;
    }

    const tags = [...new Set(editingTags.split(",").map((tag) => tag.trim()).filter(Boolean))];
    const nextMetadata = {
      ...documentMetadata,
      [editingFile.id]: {
        name: editingName.trim(),
        tags,
        folder: editingFolder.trim(),
      },
    };
    try {
      localStorage.setItem(metadataStorageKey, JSON.stringify(nextMetadata));
    } catch (err) {
      console.error("Could not save document metadata", err);
      showToast("Could not save document details in this browser.", "error");
      return;
    }

    setDocumentMetadata(nextMetadata);
    setEditingFile(null);
    showToast("Document details saved.", "success");
  }

  async function handleBulkDelete() {
    const selectedFiles = files.filter((file) => selectedIds.includes(file.id));
    if (!selectedFiles.length) {
      setBulkDeleteOpen(false);
      return;
    }

    setBulkDeleting(true);
    const results = await Promise.allSettled(selectedFiles.map(async (file) => {
      const res = await fetch(`${API_BASE}/uploads/${file.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handle401(res)) throw new Error("Session expired");
      if (!res.ok) throw new Error(`Failed to delete ${file.filename}`);
      return file.id;
    }));

    const deletedIds = results
      .filter((result) => result.status === "fulfilled")
      .map((result) => result.value);
    const failedCount = results.length - deletedIds.length;
    setFiles((prev) => prev.filter((file) => !deletedIds.includes(file.id)));
    setSelectedIds((prev) => prev.filter((id) => !deletedIds.includes(id)));
    const nextMetadata = { ...documentMetadata };
    deletedIds.forEach((id) => delete nextMetadata[id]);
    setDocumentMetadata(nextMetadata);
    try {
      localStorage.setItem(metadataStorageKey, JSON.stringify(nextMetadata));
    } catch (err) {
      console.error("Could not update saved document metadata after bulk deletion", err);
      showToast("Documents were deleted, but saved names, tags, or folders could not be updated.", "error");
    }
    if (failedCount) {
      showToast(`${deletedIds.length} deleted; ${failedCount} could not be deleted.`, "error");
    } else {
      showToast(`${deletedIds.length} document${deletedIds.length === 1 ? "" : "s"} deleted.`, "success");
    }
    setBulkDeleting(false);
    setBulkDeleteOpen(false);
  }

  useEffect(() => {
    fetchUploads();
    const interval = setInterval(() => {
      fetchUploads(true);
    }, 3000);

    return () => clearInterval(interval);
  }, [token]);

  // Search, Filter & Sort
  const folderOptions = [...new Set(
    files.map((file) => documentMetadata[file.id]?.folder).filter(Boolean)
  )].sort((a, b) => a.localeCompare(b));
  const displayedFiles = [...files]
    .filter((file) => {
      const status = (file.status || "").toLowerCase();
      const isFailed = status === "failed" || Boolean(file.last_error);
      if (statusFilter === "Failed") return isFailed;
      if (statusFilter !== "All" && statusFilter.toLowerCase() !== status) return false;
      return true;
    })
    .filter((file) => {
      const folder = documentMetadata[file.id]?.folder || "";
      return folderFilter === "All" || folder === folderFilter;
    })
    .filter((file) => {
      const metadata = documentMetadata[file.id] || {};
      const query = searchTerm.trim().toLowerCase();
      return !query
        || (metadata.name || file.filename).toLowerCase().includes(query)
        || file.filename.toLowerCase().includes(query)
        || (metadata.tags || []).some((tag) => tag.toLowerCase().includes(query));
    })
    .sort((a, b) => {
      switch (sortOption) {
        case "Newest":
          return new Date(b.upload_date) - new Date(a.upload_date);

        case "Oldest":
          return new Date(a.upload_date) - new Date(b.upload_date);

        case "A-Z":
          return a.filename.localeCompare(b.filename);

        case "Z-A":
          return b.filename.localeCompare(a.filename);

        default:
          return 0;
      }
    });

  return (
    <div className="documents-view">
      {/* Executive Learning Hub — Student Command Center */}
      <StudentCommandCenter onNavigate={onNavigate} files={files} />

            {/* Upload Card */}
      <div className="upload-card">
        <h3>Upload Document</h3>
        <p className="upload-subtitle">Add PDFs, Word docs, spreadsheets, slides, or notes to your knowledge base</p>
        <div className="upload-row">
          <label className="file-input-label">
            <span>{selectedFile ? selectedFile.name : "Choose File"}</span>
            <input
              type="file"
              onChange={(e) => {
                setSelectedFile(e.target.files[0]);
                setUploadMsg("");
                setUploadStatus("");
              }}
              accept=".pdf,.docx,.doc,.txt,.md,.csv,.xlsx,.xls,.pptx,.ppt"
              className="file-input-hidden"
            />
          </label>
          <button
            className="upload-submit-btn"
            onClick={handleUpload}
            disabled={!selectedFile || uploading}
          >
            {uploading ? "Uploading..." : "Upload"}
          </button>
        </div>
        {uploading && (
          <div className="upload-progress" role="status">
            <span className="mini-spinner"></span>
            <span>Uploading {selectedFile?.name || "document"}…</span>
          </div>
        )}
        {uploadMsg && (
          <div className={`upload-msg ${uploadStatus === "error" ? "error-msg" : "success-msg"}`}>
            {uploadMsg}
          </div>
        )}
      </div>

      {/* File List */}
      <div className="file-list-card">
        <div className="file-list-header">
          <h3>Knowledge Library</h3>
          <div className="header-actions">
            <span className="file-count-badge">{files.length} file{files.length !== 1 ? "s" : ""}</span>
            <button className="btn-refresh" onClick={() => fetchUploads(false)} title="Refresh"><RefreshCw size={16} /></button>
          </div>
        </div>

        <div className="file-controls">
          <input
            type="text"
            placeholder="Search filenames and tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <CustomSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "All", label: "All Status" },
              { value: "Processing", label: "Processing" },
              { value: "Ready", label: "Ready" },
              { value: "Failed", label: "Failed" },
            ]}
          />

          <CustomSelect
            value={folderFilter}
            onChange={setFolderFilter}
            options={[
              { value: "All", label: "All Folders" },
              ...folderOptions.map((folder) => ({ value: folder, label: folder })),
            ]}
          />

          <CustomSelect
            value={sortOption}
            onChange={setSortOption}
            options={[
              { value: "Newest", label: "Newest First" },
              { value: "Oldest", label: "Oldest First" },
              { value: "A-Z", label: "A-Z" },
              { value: "Z-A", label: "Z-A" },
            ]}
          />
        </div>

        <div className="bulk-toolbar">
          <label className="select-all-documents">
            <input
              type="checkbox"
              checked={displayedFiles.length > 0 && displayedFiles.every((file) => selectedIds.includes(file.id))}
              onChange={(e) => {
                const visibleIds = displayedFiles.map((file) => file.id);
                setSelectedIds((prev) => e.target.checked
                  ? [...new Set([...prev, ...visibleIds])]
                  : prev.filter((id) => !visibleIds.includes(id)));
              }}
            />
            Select All
          </label>
          <span>{selectedIds.length} selected</span>
          {selectedIds.length > 0 && (
            <button
              className="bulk-delete-btn"
              onClick={() => setBulkDeleteOpen(true)}
              disabled={bulkDeleting}
            >
              <Trash2 size={15} /> Delete selected
            </button>
          )}
        </div>

        {loading && (
          <div className="loading-state">
            <div className="loading-dots">
              <span></span><span></span><span></span>
            </div>
            <p className="loading-text">Loading your documents...</p>
            <p className="loading-subtext">Fetching your uploaded study materials</p>
          </div>
        )}

        {!loading && error && (
          <div className="error-state">
            <p>{error}</p>
            <button onClick={() => fetchUploads(false)}>Retry</button>
          </div>
        )}

        {!loading && !error && files.length === 0 && (
          <div className="empty-state">
            <BookOpen className="empty-icon" size={44} strokeWidth={1.75} />
            <p className="empty-title">No documents yet - upload your first file to get started</p>
            <p className="empty-subtitle">Upload your first PDF to start studying with AI</p>
          </div>
        )}

        {!loading && !error && files.length > 0 && (
          <div className="file-rows">
            {displayedFiles.map((file) => {
              const isDeleting = deletingId === file.id;
              const statusRaw = (file.status || "Ready").toLowerCase();
              const isProcessing = statusRaw === "processing";
              const isFailed = statusRaw === "failed" || Boolean(file.last_error);
              const displayStatus = isFailed ? "Failed" : isProcessing ? "Processing" : "Ready";
              const metadata = documentMetadata[file.id] || {};
              const displayName = metadata.name || file.filename;

              const getFileType = (mime, filename) => {
                const ext = (filename || "").split(".").pop()?.toUpperCase() || "";
                if (["DOCX", "DOC", "PPTX", "PPT", "XLSX", "XLS", "CSV", "TXT", "MD", "PDF"].includes(ext)) {
                  return ext;
                }
                if (mime && mime.includes("/")) {
                  const subtype = mime.split("/")[1]?.split(".")[0].toUpperCase() || "";
                  if (subtype.includes("WORD") || subtype.includes("OPENXML")) return "DOCX";
                  if (subtype.includes("PRESENTATION") || subtype.includes("POWERPOINT")) return "PPTX";
                  if (subtype.includes("SHEET") || subtype.includes("EXCEL") || subtype.includes("CSV")) return "XLSX";
                  if (subtype.length <= 6) return subtype;
                }
                if (ext && ext.length <= 6) return ext;
                return "FILE";
              };

              const currentLoading = actionLoading[file.id];
              const currentError = actionError[file.id];

              return (
                <div
                  key={file.id}
                  className={`file-row ${isDeleting ? "deleting" : ""}`}
                >
                  <div className="file-row-main">
                    <input
                      className="document-select-checkbox"
                      type="checkbox"
                      checked={selectedIds.includes(file.id)}
                      onChange={(e) => setSelectedIds((prev) => e.target.checked
                        ? [...prev, file.id]
                        : prev.filter((id) => id !== file.id))}
                      aria-label={`Select ${displayName}`}
                    />
                    <div className="file-icon-box"><FileText size={20} /></div>
                    <div className="file-info">
                      <span className="file-name-text" title={displayName}>
                        {displayName}
                      </span>
                      <span className="file-type-text">
                        {getFileType(file.file_type, file.filename)}
                      </span>
                      {(metadata.folder || metadata.tags?.length > 0) && (
                        <div className="document-metadata">
                          {metadata.folder && <span className="document-folder"><Folder size={12} /> {metadata.folder}</span>}
                          {(metadata.tags || []).map((tag) => (
                            <span className="document-tag" key={tag}><Tag size={11} /> {tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="file-date-text">
                      {file.upload_date
                        ? new Date(file.upload_date).toLocaleDateString("en-US", {
                            month: "short", day: "numeric", year: "numeric",
                          })
                        : "Unknown"}                    </span>

                    <div className={`status-pill ${isFailed ? "status-failed" : isProcessing ? "status-processing" : "status-ready"}`}>
                      <span className={`status-dot ${isProcessing ? "pulse-dot" : isFailed ? "failed-dot" : "solid-dot"}`}></span>
                      {displayStatus}
                    </div>
                    {isProcessing && <span className="processing-detail">Preparing document…</span>}
                    {isFailed && <span className="processing-detail error-detail" title={file.last_error || "Document processing failed"}>{file.last_error || "Processing failed"}</span>}

                    <div className="file-row-tools">
                      <button
                        className="btn-preview-file"
                        onClick={() => setPreviewId(file.id)}
                        title="Preview document details"
                      >
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" />
                          <circle cx="12" cy="12" r="3" fill="currentColor" />
                        </svg>
                      </button>

                      <button
                        className="btn-preview-file"
                        onClick={() => openDocumentEditor(file)}
                        title="Rename or organize document"
                        aria-label={`Edit ${displayName}`}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        className="btn-delete-file"
                        onClick={() => setFileToDelete(file)}
                        disabled={isDeleting}
                        title="Delete file"
                      >
                        {isDeleting ? (
                          <span className="mini-spinner"></span>
                        ) : (
                          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: "#ef4444" }}>
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            <line x1="10" y1="11" x2="10" y2="17" />
                            <line x1="14" y1="11" x2="14" y2="17" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Document Actions Menu */}
                  <div className="file-row-actions">
                    <div className="doc-actions-cluster">
                      <button
                        className={`btn-doc-action btn-action-ask ${isProcessing ? "disabled" : ""}`}
                        onClick={() => !isProcessing && onAskAboutDocument(file)}
                        disabled={isProcessing || !!currentLoading}
                        title={isProcessing ? "File is processing" : `Ask questions about ${file.filename}`}
                      >
                        <span className="action-icon"><MessageSquare size={14} /></span>
                        <span className="action-label">Ask AI</span>
                      </button>

                      <button
                        className={`btn-doc-action btn-action-quiz ${isProcessing ? "disabled" : ""}`}
                        onClick={() => !isProcessing && handleGenerateDocQuiz(file)}
                        disabled={isProcessing || !!currentLoading}
                        title={`Generate Quiz from ${file.filename}`}
                      >
                        {currentLoading?.action === "quiz" ? (
                          <>
                            <span className="mini-action-spinner"></span>
                            <span className="action-label">Generating Quiz...</span>
                          </>
                        ) : (
                          <>
                            <span className="action-icon"><Target size={14} /></span>
                            <span className="action-label">
                              <span className="action-label-prefix">Generate </span>Quiz
                            </span>
                          </>
                        )}
                      </button>
                      <button
                        className={`btn-doc-action btn-action-flashcards ${isProcessing ? "disabled" : ""}`}
                        onClick={() => !isProcessing && handleOpenFlashcardTopics(file)}
                        disabled={isProcessing || !!currentLoading}
                        title={`Select topics & generate flashcards from ${file.filename}`}
                      >
                        {currentLoading?.action === "flashcards" ? (
                          <>
                            <span className="mini-action-spinner"></span>
                            <span className="action-label">Analyzing Topics...</span>
                          </>
                        ) : (
                          <>
                            <span className="action-icon"><Layers size={14} /></span>
                            <span className="action-label">
                              <span className="action-label-prefix">Generate </span>Flashcards
                            </span>
                          </>
                        )}
                      </button>

                      <button
                        className={`btn-doc-action btn-action-roadmap ${isProcessing ? "disabled" : ""}`}
                        onClick={() => !isProcessing && handleGenerateDocRoadmap(file)}
                        disabled={isProcessing || !!currentLoading}
                        title={`Generate Study Roadmap from ${file.filename}`}
                      >
                        {currentLoading?.action === "roadmap" ? (
                          <>
                            <span className="mini-action-spinner"></span>
                            <span className="action-label">Building Roadmap...</span>
                          </>
                        ) : (
                          <>
                            <span className="action-icon"><Map size={14} /></span>
                            <span className="action-label">
                              <span className="action-label-prefix">Generate </span><span className="action-roadmap-full">Study </span>Roadmap
                            </span>
                          </>
                        )}
                      </button>
                    </div>

                    {currentLoading && (
                      <div className="doc-action-loading-banner">
                        <span className="mini-action-spinner"></span>
                        <span className="loading-text">{currentLoading.message}</span>
                      </div>
                    )}

                    {currentError && (
                      <div className="doc-action-error-pill">
                        <span className="error-icon"><AlertTriangle size={14} /></span>
                        <span className="error-text">
                          {currentError.message}
                          {currentError.detail ? `: ${currentError.detail}` : ""}
                        </span>
                        <button
                          className="btn-retry-action"
                          onClick={() => handleActionRetry(file, currentError.action)}
                        >
                          <RotateCcw size={13} /> Retry
                        </button>
                        <button
                          className="btn-dismiss-error"
                          onClick={() => clearActionError(file.id)}
                          title="Dismiss"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {bulkDeleteOpen && (
        <div className="modal-backdrop" onClick={() => !bulkDeleting && setBulkDeleteOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setBulkDeleteOpen(false)} title="Close" disabled={bulkDeleting}>
              <X size={18} />
            </button>
            <div className="modal-icon-wrap">
              <AlertTriangle className="modal-warning-icon" size={34} strokeWidth={1.75} />
            </div>
            <h3 className="modal-title">Delete selected documents?</h3>
            <p className="modal-desc">This will permanently delete {selectedIds.length} selected document{selectedIds.length === 1 ? "" : "s"}.</p>
            <div className="modal-actions">
              <button className="modal-btn-cancel" onClick={() => setBulkDeleteOpen(false)} disabled={bulkDeleting}>Cancel</button>
              <button className="modal-btn-delete" onClick={handleBulkDelete} disabled={bulkDeleting}>
                {bulkDeleting ? "Deleting…" : "Delete selected"}
              </button>
            </div>
          </div>
        </div>
      )}

      {editingFile && (
        <div className="modal-backdrop" onClick={() => setEditingFile(null)}>
          <div className="modal-card document-edit-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setEditingFile(null)} title="Close"><X size={18} /></button>
            <h3 className="modal-title">Organize document</h3>
            <label>
              Name
              <input value={editingName} onChange={(e) => setEditingName(e.target.value)} maxLength={255} />
            </label>
            <label>
              Tags <span>Separate tags with commas</span>
              <input value={editingTags} onChange={(e) => setEditingTags(e.target.value)} placeholder="e.g. biology, exam prep" />
            </label>
            <label>
              Folder
              <input value={editingFolder} onChange={(e) => setEditingFolder(e.target.value)} placeholder="e.g. Semester 1" maxLength={80} />
            </label>
            <p className="document-edit-note">Names, tags, and folders are saved in this browser for your account.</p>
            <div className="modal-actions">
              <button className="modal-btn-cancel" onClick={() => setEditingFile(null)}>Cancel</button>
              <button className="modal-btn-delete document-save-btn" onClick={saveDocumentMetadata}>Save details</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {fileToDelete && (
        <div className="modal-backdrop" onClick={() => setFileToDelete(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close-btn"
              onClick={() => setFileToDelete(null)}
              title="Close"
            >
              <X size={18} />
            </button>
            <div className="modal-icon-wrap">
              <AlertTriangle className="modal-warning-icon" size={34} strokeWidth={1.75} />
            </div>
            <h3 className="modal-title">Delete Document</h3>
            <p className="modal-desc">
              Are you sure you want to delete <strong className="modal-filename">"{fileToDelete.filename}"</strong>?
            </p>
            <p className="modal-subtext">
              This action is <strong>irreversible</strong> and cannot be undone.
            </p>
            <div className="modal-actions">
              <button
                className="modal-btn-cancel"
                onClick={() => setFileToDelete(null)}
                disabled={deletingId === fileToDelete.id}
              >
                Cancel
              </button>
              <button
                className="modal-btn-delete"
                onClick={() => {
                  const idToDelete = fileToDelete.id;
                  const idFilename = fileToDelete.filename;
                  setFileToDelete(null);
                  handleDelete(idToDelete, idFilename);
                }}
                disabled={deletingId === fileToDelete.id}
              >
                {deletingId === fileToDelete.id ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewId && (
        <DocumentPreviewModal
          uploadId={previewId}
          onClose={() => setPreviewId(null)}
        />
      )}

      {/* Topic Selection Modal for Flashcards */}
      {topicModalFile && (
        <div className="modal-backdrop" onClick={() => !isModalGenerating && setTopicModalFile(null)}>
          <div className="modal-card topic-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close-btn"
              onClick={() => !isModalGenerating && setTopicModalFile(null)}
              disabled={isModalGenerating}
              title="Close"
            >
              <X size={14} />
            </button>

            <div className="topic-modal-header">
              <h3 className="topic-modal-title">Select Topic</h3>
              <p className="topic-modal-subtitle">
                Choose a topic from <strong className="topic-doc-highlight">"{topicModalFile.filename}"</strong>:
              </p>
            </div>

            <div className="topic-modal-body">
              <div className="topic-options-grid">
                {/* Option 1: Entire Document */}
                <div
                  className={`topic-option-card ${selectedTopic === getDocCleanTopic(topicModalFile) && !customTopicInput ? "topic-option-selected" : ""}`}
                  onClick={() => {
                    setSelectedTopic(getDocCleanTopic(topicModalFile));
                    setCustomTopicInput("");
                  }}
                >
                  <div className="topic-card-radio">
                    <span className={`radio-dot ${selectedTopic === getDocCleanTopic(topicModalFile) && !customTopicInput ? "active" : ""}`}></span>
                  </div>
                  <span className="topic-card-name"><BookOpen size={13} style={{ verticalAlign: "middle", marginRight: "6px" }} />Entire Document</span>
                </div>

                {/* Extracted Specific Topics */}
                {topicModalList.map((t, idx) => {
                  if (t === getDocCleanTopic(topicModalFile)) return null;
                  const isSelected = selectedTopic === t && !customTopicInput;
                  return (
                    <div
                      key={idx}
                      className={`topic-option-card ${isSelected ? "topic-option-selected" : ""}`}
                      onClick={() => {
                        setSelectedTopic(t);
                        setCustomTopicInput("");
                      }}
                    >
                      <div className="topic-card-radio">
                        <span className={`radio-dot ${isSelected ? "active" : ""}`}></span>
                      </div>
                      <span className="topic-card-name"><Target size={13} style={{ verticalAlign: "middle", marginRight: "6px" }} />{t}</span>
                    </div>
                  );
                })}
              </div>

              {/* Custom Topic write-in input */}
              <div className="topic-custom-box">
                <input
                  type="text"
                  className="topic-custom-input"
                  placeholder="Or type a custom topic..."
                  value={customTopicInput}
                  onChange={(e) => setCustomTopicInput(e.target.value)}
                  disabled={isModalGenerating}
                />
              </div>

              {/* Options: Count & Difficulty */}
              <div className="topic-modal-settings">
                <div className="modal-setting-item">
                  <label>Cards:</label>
                  <select
                    value={cardCountChoice}
                    onChange={(e) => setCardCountChoice(Number(e.target.value))}
                    disabled={isModalGenerating}
                  >
                    <option value={5}>5 Cards</option>
                    <option value={10}>10 Cards</option>
                    <option value={15}>15 Cards</option>
                  </select>
                </div>

                <div className="modal-setting-item">
                  <label>Difficulty:</label>
                  <select
                    value={difficultyChoice}
                    onChange={(e) => setDifficultyChoice(e.target.value)}
                    disabled={isModalGenerating}
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="modal-actions topic-modal-actions">
              <button
                className="modal-btn-cancel"
                onClick={() => setTopicModalFile(null)}
                disabled={isModalGenerating}
              >
                Cancel
              </button>
              <button
                className="modal-btn-generate"
                onClick={handleConfirmGenerateFlashcards}
                disabled={isModalGenerating || (!selectedTopic && !customTopicInput.trim())}
              >
                {isModalGenerating ? (
                  <>
                    <span className="mini-action-spinner" style={{ marginRight: "6px" }}></span>
                    Generating...
                  </>
                ) : (
                  `Generate Flashcards`
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Defense-In-Depth Response Content Sanitizer ────────────────────────────

export function extractCleanAnswerText(content) {
  if (content === null || content === undefined) return "";

  // 1. If content is an object, extract common primary answer keys
  if (typeof content === "object") {
    const candidate =
      content.answer !== undefined
        ? content.answer
        : content.content !== undefined
        ? content.content
        : content.response !== undefined
        ? content.response
        : content.text !== undefined
        ? content.text
        : content.message !== undefined
        ? content.message
        : null;

    if (candidate !== null && candidate !== undefined) {
      return extractCleanAnswerText(candidate);
    }

    try {
      return JSON.stringify(content);
    } catch {
      return "";
    }
  }

  let text = String(content).trim();

  // 2. If wrapped in markdown code block ```json ... ``` or ``` ... ```
  const codeBlockMatch = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (codeBlockMatch) {
    const inner = codeBlockMatch[1].trim();
    if (
      (inner.startsWith("{") && inner.endsWith("}")) ||
      (inner.startsWith("[") && inner.endsWith("]"))
    ) {
      try {
        const parsed = JSON.parse(inner);
        if (parsed && typeof parsed === "object") {
          const candidate =
            parsed.answer !== undefined
              ? parsed.answer
              : parsed.content !== undefined
              ? parsed.content
              : parsed.response !== undefined
              ? parsed.response
              : parsed.text !== undefined
              ? parsed.text
              : parsed.message !== undefined
              ? parsed.message
              : null;
          if (candidate !== null && candidate !== undefined) {
            return extractCleanAnswerText(candidate);
          }
        }
      } catch {}
    }
  }

  // 3. If raw JSON string like {"answer": "...", "sources": ...}
  if (text.startsWith("{") && text.endsWith("}")) {
    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === "object") {
        const candidate =
          parsed.answer !== undefined
            ? parsed.answer
            : parsed.content !== undefined
            ? parsed.content
            : parsed.response !== undefined
            ? parsed.response
            : parsed.text !== undefined
            ? parsed.text
            : parsed.message !== undefined
            ? parsed.message
            : null;
        if (candidate !== null && candidate !== undefined) {
          return extractCleanAnswerText(candidate);
        }
      }
    } catch {}
  }

  return text
    // Strip parenthesized/bracketed references/sources/documents: (Reference: ...), [Source: ...], (source ...)
    .replace(/\s*[\(\[]\s*(?:reference|source|citation|document|doc)\s*:?\s*[^)\]\n]+[\)\]]/gi, "")
    // Strip standalone raw UUID/chunk tags in parens/brackets: (2cae2f83-275f-41d3-b70a-33e6103efd1e_chunk0)
    .replace(/\s*[\(\[]\s*`?[a-f0-9\-]{30,}(?:_chunk\d+)?`?\s*[\)\]]/gi, "")
    // Strip standalone trailing reference lines
    .replace(/(?:\r?\n)+\s*(?:references?|sources?|citations?)\s*:\s*[^\n]+/gi, "")
    .trim();
}

// ─── Formatted Chat Message Component ───────────────────────────────────────

function FormattedChatMessage({ content }) {
  const rawText = extractCleanAnswerText(content);
  if (!rawText) return null;

  const cleaned = rawText;
  const lines = cleaned.split("\n");
  const elements = [];

  const parseInline = (text, keyPrefix) => {
    if (!text) return "";
    const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }
      const token = match[0];
      if (token.startsWith("**") && token.endsWith("**")) {
        parts.push(
          <strong key={`${keyPrefix}-b-${match.index}`} className="chat-strong">
            {token.slice(2, -2)}
          </strong>
        );
      } else if (token.startsWith("`") && token.endsWith("`")) {
        parts.push(
          <code key={`${keyPrefix}-c-${match.index}`} className="chat-code">
            {token.slice(1, -1)}
          </code>
        );
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts.length > 0 ? parts : text;
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      elements.push(<div key={`gap-${idx}`} className="chat-line-gap" />);
      return;
    }

    // Numbered list item: e.g. "1. **Desktop** - ..."
    const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (numMatch) {
      elements.push(
        <div key={`num-${idx}`} className="chat-list-row chat-num-row">
          <span className="chat-num-badge">{numMatch[1]}</span>
          <span className="chat-list-text">{parseInline(numMatch[2], `num-${idx}`)}</span>
        </div>
      );
      return;
    }

    // Bullet item: e.g. "- **Hardware** - ..." or "* item"
    const bulletMatch = trimmed.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch) {
      elements.push(
        <div key={`bullet-${idx}`} className="chat-list-row chat-bullet-row">
          <span className="chat-bullet-dot">▸</span>
          <span className="chat-list-text">{parseInline(bulletMatch[1], `bullet-${idx}`)}</span>
        </div>
      );
      return;
    }

    // Heading markdown: "### Title"
    const headingMatch = trimmed.match(/^#{1,4}\s+(.*)$/);
    if (headingMatch) {
      elements.push(
        <h4 key={`head-${idx}`} className="chat-heading-item">
          {parseInline(headingMatch[1], `head-${idx}`)}
        </h4>
      );
      return;
    }

    // Standalone bold title line: e.g. "**Computer - Overview**"
    if (trimmed.startsWith("**") && trimmed.endsWith("**") && trimmed.length > 4 && !trimmed.slice(2, -2).includes("**")) {
      elements.push(
        <h4 key={`bhead-${idx}`} className="chat-heading-item">
          {trimmed.slice(2, -2)}
        </h4>
      );
      return;
    }

    // Standard paragraph
    elements.push(
      <p key={`p-${idx}`} className="chat-paragraph">
        {parseInline(trimmed, `p-${idx}`)}
      </p>
    );
  });

  return <div className="chat-formatted-body">{elements}</div>;
}

// ─── Custom Scope Dropdown (Scrollable 3-4 visible items) ───────────────────

export function getDocDetails(target) {
  if (!target) return { filename: null, document_id: null };
  if (typeof target === "object") {
    return {
      filename: target.filename || null,
      document_id: target.document_id || target.id || null,
    };
  }
  return { filename: String(target), document_id: null };
}

function ScopeDropdown({ targetDocument, setTargetDocument, files }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const targetDetails = getDocDetails(targetDocument);
  const selectedLabel = targetDetails.filename || "All Documents";

  return (
    <div className="custom-scope-dropdown" ref={dropdownRef}>
      <button
        type="button"
        className="scope-dropdown-trigger"
        onClick={() => setIsOpen(!isOpen)}
        title={selectedLabel}
      >
        <span className="scope-dropdown-label">{selectedLabel}</span>
        <ChevronDown size={14} className={`scope-dropdown-arrow ${isOpen ? "open" : ""}`} />
      </button>

      {isOpen && (
        <div className="scope-dropdown-menu">
          <div
            className={`scope-dropdown-item ${!targetDocument ? "selected" : ""}`}
            onClick={() => {
              setTargetDocument(null);
              setIsOpen(false);
            }}
          >
            <span className="scope-doc-name">All Documents</span>
            <span className="scope-doc-badge"><Globe size={12} /> Global</span>
          </div>
          {files.map((file) => {
            const isProcessing = (file.status || "").toLowerCase() === "processing";
            const fileDocId = file.document_id || file.id;
            const isSelected =
              (targetDetails.document_id && fileDocId === targetDetails.document_id) ||
              (!targetDetails.document_id && targetDetails.filename && file.filename === targetDetails.filename);

            return (
              <div
                key={file.id}
                className={`scope-dropdown-item ${isSelected ? "selected" : ""} ${
                  isProcessing ? "disabled" : ""
                }`}
                onClick={() => {
                  if (!isProcessing) {
                    setTargetDocument({
                      filename: file.filename,
                      document_id: file.document_id || file.id,
                    });
                    setIsOpen(false);
                  }
                }}
                title={file.filename}
              >
                <span className="scope-doc-name">{file.filename}</span>
                <span className="scope-doc-badge">
                  {isProcessing ? (<><Clock size={12} /> Processing</>) : (<><CheckCircle2 size={12} /> Ready</>)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ChatView({ targetDocument, setTargetDocument }) {
  const { token, userEmail, handle401 } = useAuth();
  const { showToast } = useToast();
  const [files, setFiles] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const textBeforeListeningRef = useRef("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeletingHistory, setIsDeletingHistory] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const API_BASE = import.meta.env.VITE_API_BASE_URL;

  const docDetails = getDocDetails(targetDocument);
  const selectedDocName = docDetails.filename;

  // Track resolved document_id (either passed directly or resolved from files list)
  const [resolvedDocId, setResolvedDocId] = useState(docDetails.document_id);

  useEffect(() => {
    if (docDetails.document_id) {
      setResolvedDocId(docDetails.document_id);
    } else if (selectedDocName && files.length > 0) {
      const match = files.find((f) => f.filename === selectedDocName);
      if (match && (match.document_id || match.id)) {
        setResolvedDocId(match.document_id || match.id);
      }
    } else if (!targetDocument) {
      setResolvedDocId(null);
    }
  }, [targetDocument, files, docDetails.document_id, selectedDocName]);

  const welcomeMessage = {
    role: "assistant",
    content: selectedDocName
      ? `Hello! I'm ready to answer any questions about "${selectedDocName}". What would you like to explore?`
      : "Hello! I'm your StudyMind AI assistant. Select a document or ask me anything about your uploaded study materials.",
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  };

  // Immediate empty state on mount / doc switch: zero visual bleed guaranteed
  const [messages, setMessages] = useState([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);

  // Storage key strictly scoped to userEmail AND active document_id
  const getStorageKey = (docId) => {
    const scope = docId ? `doc_${docId}` : (selectedDocName ? `docname_${selectedDocName}` : "global");
    return userEmail ? `studymind_chat_history_${userEmail}_${scope}` : `studymind_chat_history_${scope}`;
  };

  // Fetch uploads to populate document scope selector
  function fetchUploads() {
    fetch(`${API_BASE}/uploads`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (handle401(res)) return;
        if (res.ok) return res.json();
      })
      .then((data) => {
        if (data && Array.isArray(data)) {
          setFiles(data);
          if (!resolvedDocId && selectedDocName) {
            const match = data.find((f) => f.filename === selectedDocName);
            if (match && (match.document_id || match.id)) {
              setResolvedDocId(match.document_id || match.id);
            }
          }
        }
      })
      .catch(() => {});
  }

  useEffect(() => {
    fetchUploads();
    const interval = setInterval(fetchUploads, 3000);
    return () => clearInterval(interval);
  }, [token]);

  // Load past conversation from backend whenever resolvedDocId or selectedDocName changes
  useEffect(() => {
    let isCancelled = false;

    // Immediately clear chat UI so zero carry-over occurs even for a single render frame
    setMessages([]);
    setIsHistoryLoading(true);

    let url = `${API_BASE}/chat-history`;
    if (resolvedDocId) {
      url += `?document_id=${encodeURIComponent(resolvedDocId)}`;
    }

    fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (handle401(res)) return;
        if (!res.ok) throw new Error("Failed to load chat history");
        return res.json();
      })
      .then((data) => {
        if (isCancelled) return;
        if (data && Array.isArray(data) && data.length > 0) {
          const formatted = data.map((msg) => ({
            role: msg.role,
            content: extractCleanAnswerText(msg.content),
            sources: Array.isArray(msg.sources) ? msg.sources : [],
            timing: msg.timing || null,
            timestamp: msg.timestamp
              ? new Date(msg.timestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          }));
          setMessages(formatted);
        } else {
          // If no previous history exists for this document, show starter welcome message
          setMessages([welcomeMessage]);
        }
      })
      .catch(() => {
        if (isCancelled) return;
        setMessages([welcomeMessage]);
      })
      .finally(() => {
        if (!isCancelled) {
          setIsHistoryLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [token, resolvedDocId, selectedDocName]);

  // Save history to scoped localStorage
  useEffect(() => {
    if (messages && messages.length > 0 && !isHistoryLoading) {
      try {
        const key = getStorageKey(resolvedDocId);
        localStorage.setItem(key, JSON.stringify(messages));
      } catch {}
    }
  }, [messages, resolvedDocId, userEmail, isHistoryLoading]);

  // Save one message to the backend
  function saveMessage(message) {
    fetch(`${API_BASE}/chat-history`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        role: message.role,
        content: message.content,
        sources: message.sources || null,
        timing: message.timing || null,
        document_id: resolvedDocId || null,
      }),
    }).catch(() => {
      // Silent fail
    });
  }

  const scrollToBottom = () => {
    const container = document.getElementById("chat-messages-scroll");
    if (container) container.scrollTop = container.scrollHeight;
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, isHistoryLoading]);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
      } catch (err) {}
      setIsListening(false);
    }

    const userMessage = {
      role: "user",
      content: input.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage]);
    saveMessage(userMessage);
    setInput("");
    setIsLoading(true);

    const apiHistory = messages.map((msg) => ({
      role: msg.role === "assistant" ? "assistant" : "user",
      content: msg.content,
    }));

    try {
      const response = await fetch(`${API_BASE}/ask`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          question: userMessage.content,
          history: apiHistory,
          top_k: 4,
          include_sources: true,
          filename: selectedDocName || null,
          document_id: resolvedDocId || null,
        }),
      });

      if (handle401(response)) return;
      if (!response.ok) throw new Error("Failed to connect to AI server");

      const data = await response.json();

      const rawAnswer =
        typeof data === "string"
          ? data
          : data && typeof data === "object"
          ? data.answer !== undefined
            ? data.answer
            : data.content !== undefined
            ? data.content
            : data.response !== undefined
            ? data.response
            : data.text !== undefined
            ? data.text
            : data.message !== undefined
            ? data.message
            : ""
          : "";

      const cleanAnswer = extractCleanAnswerText(rawAnswer);

      const assistantMessage = {
        role: "assistant",
        content: cleanAnswer,
        sources: Array.isArray(data.sources) ? data.sources : [],
        timing: data.timing || null,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      saveMessage(assistantMessage);
    } catch (err) {
      const errorMessage = {
        role: "assistant",
        content: "Sorry, I had trouble reaching the AI server. Please make sure the backend is running.",
        isError: true,
        failedQuestion: userMessage.content,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Cleanup speech recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (err) {}
      }
    };
  }, []);

  const handleToggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast("Speech recognition is not supported in this browser. Please try Chrome or Edge.", "warning");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (err) {}
      }
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";
      textBeforeListeningRef.current = input;

      recognition.onstart = () => {
        setIsListening(true);
        showToast("Listening... Speak your question now", "info");
      };

      recognition.onresult = (event) => {
        let currentSessionTranscript = "";
        for (let i = 0; i < event.results.length; ++i) {
          currentSessionTranscript += event.results[i][0].transcript;
        }
        const base = textBeforeListeningRef.current;
        const combined = base ? `${base.trim()} ${currentSessionTranscript.trim()}` : currentSessionTranscript.trim();
        setInput(combined);
      };

      recognition.onerror = (event) => {
        console.warn("Speech recognition error:", event.error);
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          showToast("Microphone access was denied. Please allow microphone permissions in browser.", "error");
        } else if (event.error === "no-speech") {
          showToast("No speech detected. Mic turned off.", "info");
        } else if (event.error !== "aborted") {
          showToast(`Voice input error: ${event.error}`, "warning");
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error("Failed to start speech recognition:", err);
      showToast("Could not start voice recognition", "error");
      setIsListening(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Delete chat history for document (with confirmation modal)
  const handleDeleteDocHistory = async () => {
    setIsDeletingHistory(true);
    setDeleteError("");
    try {
      const docIdParam = resolvedDocId ? `?document_id=${encodeURIComponent(resolvedDocId)}` : "";
      const res = await fetch(`${API_BASE}/chat-history${docIdParam}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (handle401(res)) return;

      // Remove from localStorage cache
      try {
        const key = getStorageKey(resolvedDocId);
        localStorage.removeItem(key);
      } catch {}

      // Reset to fresh starter message
      setMessages([welcomeMessage]);
      setShowDeleteModal(false);
    } catch (err) {
      console.error("Failed to delete chat history:", err);
      setDeleteError("Failed to delete history from server. Please try again.");
      setMessages([welcomeMessage]);
      setShowDeleteModal(false);
    } finally {
      setIsDeletingHistory(false);
    }
  };

  // Clear global chat history (for all-documents view)
  const clearGlobalHistory = () => {
    if (window.confirm("Are you sure you want to clear your conversation history?")) {
      fetch(`${API_BASE}/chat-history`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => {
          if (handle401(res)) return;
          try {
            localStorage.removeItem(getStorageKey(null));
          } catch {}
          setMessages([welcomeMessage]);
        })
        .catch(() => {
          setMessages([welcomeMessage]);
        });
    }
  };

  return (
    <div className="chat-view">
      {/* Chat Header Bar */}
      <div className="chat-header-bar">
        <div className="chat-doc-selector-container">
          <span className="selector-icon"><Target size={14} /> Scope:</span>
          <ScopeDropdown
            targetDocument={targetDocument}
            setTargetDocument={setTargetDocument}
            files={files}
          />
          {selectedDocName && (
            <button
              className="btn-clear-target-doc"
              onClick={() => setTargetDocument(null)}
              title="Clear active document filter"
            >
              <X size={14} /> Clear Filter
            </button>
          )}
        </div>

        <div className="chat-header-right">
          <div className="chat-status-info">
            <span className="status-dot-green"></span>
            <span className="status-text">Online</span>
          </div>

          {selectedDocName ? (
            <button
              className="btn-delete-doc-chat"
              onClick={() => {
                setDeleteError("");
                setShowDeleteModal(true);
              }}
              title={`Delete chat history for ${selectedDocName}`}
            >
              <Trash2 size={14} />
              <span>Delete chat history</span>
            </button>
          ) : (
            <button className="btn-clear-chat" onClick={clearGlobalHistory}>
              Clear
            </button>
          )}
        </div>
      </div>

      {selectedDocName && (
        <div className="target-doc-banner">
          <span>Asking specifically about <strong>"{selectedDocName}"</strong></span>
        </div>
      )}

      <div className="chat-messages-scroll" id="chat-messages-scroll">
        {isHistoryLoading ? (
          <div className="chat-loading-history">
            <span className="mini-spinner"></span>
            <span>Loading conversation for "{selectedDocName || 'All Documents'}"...</span>
          </div>
        ) : (
          (messages || []).map((msg, index) => (
            <div key={index} className={`msg-wrapper ${msg.role === "user" ? "msg-user" : "msg-ai"}`}>
              <div
                className={`msg-bubble ${
                  msg.role === "user" ? "bubble-user" : "bubble-ai"
                } ${msg.isError ? "bubble-error" : ""}`}
              >
                <div className="msg-content">
                  {msg.role === "user" ? msg.content : <FormattedChatMessage content={msg.content} />}
                </div>

                {msg.isError && (
                  <div style={{ marginTop: "10px", paddingTop: "8px", borderTop: "1px solid rgba(239, 68, 68, 0.25)" }}>
                    <button
                      className="btn-retry-chat"
                      style={{
                        background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                        color: "#ffffff",
                        fontWeight: "600",
                        padding: "6px 14px",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontSize: "0.82rem",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        boxShadow: "0 2px 8px rgba(239, 68, 68, 0.35)",
                        border: "none",
                      }}
                      onClick={() => {
                        if (msg.failedQuestion) {
                          setInput(msg.failedQuestion);
                        }
                      }}
                    >
                      <RotateCcw size={14} /> Retry
                    </button>
                  </div>
                )}

                {msg.sources && msg.sources.length > 0 && !/^(hello|hi|hey)[!,.\s]/i.test(String(msg.content || "").trim()) && (
                  <div className="msg-sources">
                    <span className="sources-title"><Search size={13} /> Sources:</span>
                    <div className="sources-list">
                      {msg.sources.map((src, i) => {
                        const docName = typeof src === "string" ? src : (src?.document || src?.filename || src?.document_id || "Document");
                        const chunkLabel = typeof src === "string" ? "" : (src?.chunk !== undefined ? String(src.chunk) : "");
                        return (
                          <span key={i} className="source-chip" title={chunkLabel}>
                            {docName}
                          </span>
                        );
                      })}
                    </div>
                    {msg.timing && (
                      <span className="source-speed">
                        Grounded in {msg.timing.total_ms}ms (LLM: {msg.timing.llm_ms}ms)
                      </span>
                    )}
                  </div>
                )}

                <span className="msg-time">{msg.timestamp}</span>
              </div>
            </div>
          ))
        )}

        {isLoading && (
          <div className="msg-wrapper msg-ai">
            <div className="msg-bubble bubble-ai typing-bubble">
              <div className="typing-header">
                <span className="typing-text">AI is typing</span>
              </div>
              <div className="typing-dots">
                <span></span><span></span><span></span>
              </div>
            </div>
          </div>
        )}
      </div>

      {isListening && (
        <div className="chat-voice-recording-banner">
          <div className="voice-recording-indicator">
            <span className="recording-dot"></span>
            <span className="recording-text">Listening... Speak now</span>
          </div>
          <div className="voice-waves">
            <span className="voice-bar"></span>
            <span className="voice-bar"></span>
            <span className="voice-bar"></span>
            <span className="voice-bar"></span>
          </div>
          <button
            type="button"
            className="btn-stop-voice"
            onClick={handleToggleListening}
            title="Finish speaking"
          >
            Done
          </button>
        </div>
      )}

      <form className="chat-input-bar" onSubmit={handleSend}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            selectedDocName
              ? `Ask about "${selectedDocName.length > 20 ? selectedDocName.slice(0, 18) + '...' : selectedDocName}"...`
              : "Ask a question about your documents..."
          }
          className="chat-text-input"
          disabled={isLoading}
        />
        <div className="chat-input-btn-group">
          <button
            type="button"
            className={`btn-mic-chat ${isListening ? "listening" : ""}`}
            onClick={handleToggleListening}
            title={isListening ? "Stop listening (Voice active)" : "Dictate question (Voice to text)"}
            aria-label={isListening ? "Stop voice dictation" : "Start voice dictation"}
          >
            {isListening ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
          <button type="submit" className="btn-send-chat" disabled={!input.trim() || isLoading}>
            <Send size={16} />
          </button>
        </div>
      </form>

      {/* Delete Chat History Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-backdrop" onClick={() => !isDeletingHistory && setShowDeleteModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close-btn"
              onClick={() => !isDeletingHistory && setShowDeleteModal(false)}
              title="Close"
              disabled={isDeletingHistory}
            >
              <X size={18} />
            </button>
            <div className="modal-icon-wrap" style={{ background: "rgba(239, 68, 68, 0.12)", color: "#ef4444" }}>
              <Trash2 size={34} strokeWidth={1.75} />
            </div>
            <h3 className="modal-title">Delete Chat History</h3>
            <p className="modal-desc">
              Are you sure you want to delete the chat history for{" "}
              <strong className="modal-filename">"{selectedDocName}"</strong>?
            </p>
            <p className="modal-subtext">
              This action will permanently delete all questions and answers scoped to this document and clear related AI cache. This cannot be undone.
            </p>
            {deleteError && (
              <div className="upload-msg error-msg" style={{ marginBottom: "1rem" }}>
                {deleteError}
              </div>
            )}
            <div className="modal-actions">
              <button
                className="modal-btn-cancel"
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeletingHistory}
              >
                Cancel
              </button>
              <button
                className="modal-btn-delete"
                onClick={handleDeleteDocHistory}
                disabled={isDeletingHistory}
              >
                {isDeletingHistory ? (
                  <>
                    <span className="mini-spinner" style={{ marginRight: 6 }}></span>
                    Deleting...
                  </>
                ) : (
                  "Delete History"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function GraphView({ onNavigate }) {
  return <KnowledgeGraphView onNavigate={onNavigate} />;
}
// ─── Main Dashboard Export ───────────────────────────────────────────────────

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("documents");
  const [targetDocument, setTargetDocument] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [quizContext, setQuizContext] = useState(null);
  const [flashcardsContext, setFlashcardsContext] = useState(null);
  const [roadmapContext, setRoadmapContext] = useState(null);
  const { logout } = useAuth();

  const handleAskAboutDocument = (doc) => {
    if (typeof doc === "string") {
      setTargetDocument({ filename: doc, document_id: null });
    } else if (doc && typeof doc === "object") {
      setTargetDocument({
        filename: doc.filename,
        document_id: doc.document_id || doc.id || null,
      });
    } else {
      setTargetDocument(null);
    }
    setActiveTab("chat");
  };

  const handleLaunchQuiz = (context) => {
    setQuizContext(context);
    setActiveTab("quiz");
  };

  const handleLaunchFlashcards = (context) => {
    setFlashcardsContext(context);
    setActiveTab("flashcards");
  };

  const handleLaunchRoadmap = (context) => {
    setRoadmapContext(context);
    setActiveTab("roadmap");
  };

  const handleConfirmLogout = () => {
    setShowLogoutModal(false);
    logout();
  };

  return (
    <div className="app-shell">
      <SidebarNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onRequestLogout={() => setShowLogoutModal(true)}
      />
      <div className="main-area">
        <TopBar activeTab={activeTab} onNavigate={setActiveTab} />
        <div className="page-content">
          {activeTab === "documents" && (
            <DocumentsView
              onAskAboutDocument={handleAskAboutDocument}
              onNavigate={setActiveTab}
              onLaunchQuiz={handleLaunchQuiz}
              onLaunchFlashcards={handleLaunchFlashcards}
              onLaunchRoadmap={handleLaunchRoadmap}
            />
          )}
          {activeTab === "chat" && (
            <ChatView
              key={getDocDetails(targetDocument).document_id || getDocDetails(targetDocument).filename || "global"}
              targetDocument={targetDocument}
              setTargetDocument={setTargetDocument}
            />
          )}
          {activeTab === "flashcards" && <FlashcardsView initialContext={flashcardsContext} />}
          {activeTab === "quiz" && <QuizView initialContext={quizContext} onLaunchRoadmap={handleLaunchRoadmap} />}
          {activeTab === "results" && <QuizResultsView onLaunchRoadmap={handleLaunchRoadmap} />}
          {activeTab === "analytics" && (
            <Suspense fallback={<div className="loading-text">Loading analytics…</div>}>
              <StudyAnalyticsDashboard />
            </Suspense>
          )}
          {activeTab === "roadmap" && (
            <StudyRoadmapView onNavigate={setActiveTab} initialContext={roadmapContext} />
          )}
          {activeTab === "graph" && (
            <GraphView onNavigate={setActiveTab} />
          )}
          {(activeTab === "profile" || activeTab === "settings") && (
            <ProfileView onRequestLogout={() => setShowLogoutModal(true)} />
          )}
        </div>
      </div>
      <LogoutModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}