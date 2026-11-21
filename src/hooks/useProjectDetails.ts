"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { savePendingOfflineUpdate } from "@/lib/offline-sync";

export function useProjectDetails(projectId: string) {
  const router = useRouter();

  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Estados dos Modais
  const [isRegenerateModalOpen, setIsRegenerateModalOpen] = useState(false);
  const [regeneratingToken, setRegeneratingToken] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  // Form states: Adicionar Relato
  const [updateTitle, setUpdateTitle] = useState("");
  const [updateDescription, setUpdateDescription] = useState("");
  const [updateStageId, setUpdateStageId] = useState("");
  const [visibleToClient, setVisibleToClient] = useState(true);
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
  const [submittingUpdate, setSubmittingUpdate] = useState(false);

  // Form states: Editar Relato
  const [editingUpdate, setEditingUpdate] = useState<any>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStageId, setEditStageId] = useState("");
  const [editVisibleToClient, setEditVisibleToClient] = useState(true);
  const [editPhotos, setEditPhotos] = useState<string[]>([]);
  const [savingEdit, setSavingEdit] = useState(false);

  // Form states: Excluir Relato
  const [updateToDelete, setUpdateToDelete] = useState<{ id: string; title: string } | null>(null);
  const [deletingUpdate, setDeletingUpdate] = useState(false);

  // Form states: Documentos
  const [docName, setDocName] = useState("");
  const [docCategory, setDocCategory] = useState("PLANTA_BAIXA");
  const [docUrl, setDocUrl] = useState("");
  const [submittingDoc, setSubmittingDoc] = useState(false);

  // Form states: Nova Etapa
  const [isStageModalOpen, setIsStageModalOpen] = useState(false);
  const [newStageName, setNewStageName] = useState("");
  const [newStageDescription, setNewStageDescription] = useState("");
  const [newStageWeight, setNewStageWeight] = useState(2);
  const [newStageStartDate, setNewStageStartDate] = useState("");
  const [newStageEndDate, setNewStageEndDate] = useState("");
  const [submittingStage, setSubmittingStage] = useState(false);

  // Form states: Excluir Etapa
  const [stageToDelete, setStageToDelete] = useState<{ id: string; name: string } | null>(null);
  const [deletingStage, setDeletingStage] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchProject = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/projects/${projectId}`);
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/");
          return;
        }
        router.push("/dashboard");
        return;
      }
      const data = await res.json();
      setProject(data.project);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [projectId]);

  const handleUpdateStageStatus = async (stageId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/projects/${projectId}/stages`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stageId, status: newStatus }),
      });
      if (res.ok) {
        showToast("Status da etapa atualizado!");
        fetchProject();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const confirmDeleteStage = async () => {
    if (!stageToDelete) return;
    setDeletingStage(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/stages?stageId=${stageToDelete.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast("Etapa excluída com sucesso!");
        setStageToDelete(null);
        fetchProject();
      } else {
        showToast("Não foi possível excluir a etapa.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingStage(false);
    }
  };

  const handleCreateStage = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingStage(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/stages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newStageName,
          description: newStageDescription,
          weight: Number(newStageWeight),
          dateExpectedStart: newStageStartDate || null,
          dateExpectedEnd: newStageEndDate || null,
        }),
      });
      if (res.ok) {
        showToast("Nova etapa adicionada à obra!");
        setIsStageModalOpen(false);
        setNewStageName("");
        setNewStageDescription("");
        setNewStageWeight(2);
        setNewStageStartDate("");
        setNewStageEndDate("");
        fetchProject();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingStage(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        if (!res.ok) throw new Error("Erro no upload");
        const data = await res.json();
        setSelectedPhotos((prev) => [...prev, data.url]);
        showToast(`Foto ${file.name} carregada!`);
      } catch {
        alert(`Falha ao fazer upload de ${file.name}`);
      }
    }
  };

  const handleEditFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        if (!res.ok) throw new Error("Erro no upload");
        const data = await res.json();
        setEditPhotos((prev) => [...prev, data.url]);
        showToast(`Foto ${file.name} adicionada!`);
      } catch {
        alert(`Falha ao fazer upload de ${file.name}`);
      }
    }
  };

  const handleStartEditUpdate = (up: any) => {
    setEditingUpdate(up);
    setEditTitle(up.title || "");
    setEditDescription(up.description || "");
    setEditStageId(up.stageId || "");
    setEditVisibleToClient(up.visibleToClient !== undefined ? up.visibleToClient : true);
    setEditPhotos(up.images || []);
  };

  const handleSaveEditUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUpdate) return;
    setSavingEdit(true);

    try {
      const res = await fetch(`/api/projects/${projectId}/updates`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          updateId: editingUpdate.id,
          title: editTitle,
          description: editDescription,
          stageId: editStageId || null,
          visibleToClient: editVisibleToClient,
          images: editPhotos,
        }),
      });

      if (res.ok) {
        showToast("Relato atualizado com sucesso!");
        setEditingUpdate(null);
        fetchProject();
      } else {
        const d = await res.json();
        alert(d.error || "Erro ao salvar alterações.");
      }
    } catch (err) {
      console.error(err);
      alert("Erro ao conectar com o servidor.");
    } finally {
      setSavingEdit(false);
    }
  };

  const confirmDeleteUpdate = async () => {
    if (!updateToDelete) return;
    setDeletingUpdate(true);

    try {
      const res = await fetch(`/api/projects/${projectId}/updates?updateId=${updateToDelete.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        showToast("Relato excluído com sucesso!");
        setUpdateToDelete(null);
        fetchProject();
      } else {
        const d = await res.json();
        alert(d.error || "Erro ao excluir relato.");
      }
    } catch (err) {
      console.error(err);
      alert("Erro ao excluir relato.");
    } finally {
      setDeletingUpdate(false);
    }
  };

  const handleCreateUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingUpdate(true);

    if (typeof window !== "undefined" && !navigator.onLine) {
      try {
        await savePendingOfflineUpdate({
          projectId,
          stageId: updateStageId || null,
          title: updateTitle,
          description: updateDescription,
          photos: selectedPhotos,
          visibleToClient,
        });
        showToast("Salvo offline! Será sincronizado ao reconectar.");
        setUpdateTitle("");
        setUpdateDescription("");
        setUpdateStageId("");
        setSelectedPhotos([]);
      } catch (err) {
        console.error(err);
        showToast("Erro ao salvar offline.");
      } finally {
        setSubmittingUpdate(false);
      }
      return;
    }

    try {
      const res = await fetch(`/api/projects/${projectId}/updates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: updateTitle,
          description: updateDescription,
          stageId: updateStageId || null,
          visibleToClient,
          photos: selectedPhotos,
        }),
      });
      if (res.ok) {
        showToast("Relato adicionado ao diário!");
        setUpdateTitle("");
        setUpdateDescription("");
        setUpdateStageId("");
        setSelectedPhotos([]);
        fetchProject();
      } else {
        throw new Error("Falha na resposta da API");
      }
    } catch (err) {
      console.warn("Falha de conexão ao enviar relato, salvando na fila offline...", err);
      try {
        await savePendingOfflineUpdate({
          projectId,
          stageId: updateStageId || null,
          title: updateTitle,
          description: updateDescription,
          photos: selectedPhotos,
          visibleToClient,
        });
        showToast("Sem sinal: Relato salvo offline no aparelho!");
        setUpdateTitle("");
        setUpdateDescription("");
        setUpdateStageId("");
        setSelectedPhotos([]);
      } catch (saveErr) {
        console.error(saveErr);
        showToast("Erro ao salvar relato.");
      }
    } finally {
      setSubmittingUpdate(false);
    }
  };

  const handleCreateDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingDoc(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/documents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: docName,
          type: docCategory,
          category: docCategory,
          fileUrl: docUrl,
        }),
      });
      if (res.ok) {
        showToast("Documento disponibilizado!");
        setDocName("");
        setDocUrl("");
        fetchProject();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingDoc(false);
    }
  };

  const copyClientLink = () => {
    if (!project) return;
    const url = `${window.location.origin}/acompanhar/${project.magicToken}`;
    navigator.clipboard.writeText(url);
    showToast("Link do cliente copiado!");
  };

  const openWhatsApp = () => {
    if (!project) return;
    const url = `${window.location.origin}/acompanhar/${project.magicToken}`;
    const clientGreeting = project.clientName ? `Olá, ${project.clientName}!` : "Olá!";
    const message = `${clientGreeting} Aqui está o link exclusivo do seu Diário de Obra para acompanhar o progresso em tempo real:\n\n${url}`;
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://api.whatsapp.com/send?text=${encodedMessage}`, "_blank");
  };

  const handleRegenerateToken = async () => {
    setRegeneratingToken(true);
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "regenerate_token" }),
      });
      const data = await res.json();
      if (res.ok) {
        setProject((prev: any) => ({ ...prev, magicToken: data.magicToken }));
        setIsRegenerateModalOpen(false);
        showToast("Novo link de acesso gerado com sucesso!");
      } else {
        alert(data.error || "Erro ao regenerar link.");
      }
    } catch (err) {
      console.error(err);
      alert("Erro ao conectar com o servidor.");
    } finally {
      setRegeneratingToken(false);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      setGeneratingPdf(true);
      showToast("Gerando relatório executivo em PDF...");
      const res = await fetch(`/api/projects/${projectId}/pdf`);
      if (!res.ok) {
        throw new Error("Falha ao gerar relatório.");
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `relatorio-${project?.name?.toLowerCase().replace(/[^a-z0-9]/g, "-") || "obra"}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showToast("Relatório PDF baixado com sucesso!");
    } catch (err) {
      console.error(err);
      showToast("Erro ao exportar PDF.");
    } finally {
      setGeneratingPdf(false);
    }
  };

  return {
    project,
    loading,
    toastMessage,
    showToast,
    // Modais e status
    isRegenerateModalOpen,
    setIsRegenerateModalOpen,
    regeneratingToken,
    handleRegenerateToken,
    generatingPdf,
    handleDownloadPdf,
    copyClientLink,
    openWhatsApp,
    // Etapas
    handleUpdateStageStatus,
    isStageModalOpen,
    setIsStageModalOpen,
    newStageName,
    setNewStageName,
    newStageDescription,
    setNewStageDescription,
    newStageWeight,
    setNewStageWeight,
    newStageStartDate,
    setNewStageStartDate,
    newStageEndDate,
    setNewStageEndDate,
    submittingStage,
    handleCreateStage,
    stageToDelete,
    setStageToDelete,
    deletingStage,
    confirmDeleteStage,
    // Relatos
    updateTitle,
    setUpdateTitle,
    updateDescription,
    setUpdateDescription,
    updateStageId,
    setUpdateStageId,
    visibleToClient,
    setVisibleToClient,
    selectedPhotos,
    setSelectedPhotos,
    submittingUpdate,
    handleFileUpload,
    handleCreateUpdate,
    editingUpdate,
    setEditingUpdate,
    editTitle,
    setEditTitle,
    editDescription,
    setEditDescription,
    editStageId,
    setEditStageId,
    editVisibleToClient,
    setEditVisibleToClient,
    editPhotos,
    setEditPhotos,
    savingEdit,
    handleEditFileUpload,
    handleStartEditUpdate,
    handleSaveEditUpdate,
    updateToDelete,
    setUpdateToDelete,
    deletingUpdate,
    confirmDeleteUpdate,
    // Documentos
    docName,
    setDocName,
    docCategory,
    setDocCategory,
    docUrl,
    setDocUrl,
    submittingDoc,
    handleCreateDocument,
  };
}
