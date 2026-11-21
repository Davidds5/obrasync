"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Share2,
  Paperclip,
  CheckCircle2,
  Clock,
  Plus,
  Send,
  Lock,
  Eye,
  AlertTriangle,
  FileText,
  Trash2,
  Edit,
  X,
  Image as ImageIcon,
  MessageCircle,
  RefreshCw,
  FileDown,
} from "lucide-react";
import { savePendingOfflineUpdate } from "@/lib/offline-sync";

export default function ProjectManagementPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"stages" | "updates" | "documents">("stages");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Estados para o Modal de Regeneração de Magic Link
  const [isRegenerateModalOpen, setIsRegenerateModalOpen] = useState(false);
  const [regeneratingToken, setRegeneratingToken] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  // Form states for adding update
  const [updateTitle, setUpdateTitle] = useState("");
  const [updateDescription, setUpdateDescription] = useState("");
  const [updateStageId, setUpdateStageId] = useState("");
  const [visibleToClient, setVisibleToClient] = useState(true);
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
  const [submittingUpdate, setSubmittingUpdate] = useState(false);

  // States for EDITING an update
  const [editingUpdate, setEditingUpdate] = useState<any>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStageId, setEditStageId] = useState("");
  const [editVisibleToClient, setEditVisibleToClient] = useState(true);
  const [editPhotos, setEditPhotos] = useState<string[]>([]);
  const [savingEdit, setSavingEdit] = useState(false);

  // States for DELETING an update
  const [updateToDelete, setUpdateToDelete] = useState<{ id: string; title: string } | null>(null);
  const [deletingUpdate, setDeletingUpdate] = useState(false);

  // Form states for documents
  const [docName, setDocName] = useState("");
  const [docCategory, setDocCategory] = useState("PLANTA_BAIXA");
  const [docUrl, setDocUrl] = useState("");
  const [submittingDoc, setSubmittingDoc] = useState(false);

  // Form states for new stage modal
  const [isStageModalOpen, setIsStageModalOpen] = useState(false);
  const [newStageName, setNewStageName] = useState("");
  const [newStageDescription, setNewStageDescription] = useState("");
  const [newStageWeight, setNewStageWeight] = useState(2);
  const [newStageStartDate, setNewStageStartDate] = useState("");
  const [newStageEndDate, setNewStageEndDate] = useState("");
  const [submittingStage, setSubmittingStage] = useState(false);

  // Form states for delete stage modal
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
      } catch (err) {
        alert(`Falha ao fazer upload de ${file.name}`);
      }
    }
  };

  const handleRemoveImage = (index: number) => {
    setSelectedPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveEditImage = (index: number) => {
    setEditPhotos((prev) => prev.filter((_, i) => i !== index));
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
      } catch (err) {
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
    const url = `${window.location.origin}/acompanhar/${project.magicToken}`;
    navigator.clipboard.writeText(url);
    showToast("Link do cliente copiado!");
  };

  const openWhatsApp = () => {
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

  if (loading || !project) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-zinc-500">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-900 border-t-transparent" />
          <span>Carregando detalhes da obra...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-[#141416] antialiased selection:bg-[#18181B] selection:text-white bg-gradient-to-b from-[#FFFFFF] via-[#F4F4F6] via-35% to-[#ECECEE]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl bg-[#18181B] px-5 py-3 text-xs font-bold text-white shadow-xl toast-animated">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-zinc-200/80 bg-white/95 backdrop-blur-md sticky top-0 z-30 shadow-xs">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="btn-secondary-tactile flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            >
              <ArrowLeft className="h-4 w-4 text-zinc-700" />
            </Link>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-serif-editorial text-sm sm:text-base font-bold text-zinc-900 truncate max-w-[200px] sm:max-w-md">
                  {project.name}
                </h1>
                <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-bold text-zinc-700 border border-zinc-200 shrink-0">
                  {project.progress?.percentage || 0}% Concluído
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 truncate">{project.address || "Sem endereço"}</p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={handleDownloadPdf}
              disabled={generatingPdf}
              className="btn-secondary-tactile flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl disabled:opacity-50 shrink-0"
              title="Exportar Relatório Executivo em PDF com fotos e etapas"
            >
              <FileDown className="h-3.5 w-3.5 text-zinc-700" />
              <span>{generatingPdf ? "Gerando..." : "Relatório PDF"}</span>
            </button>
            <button
              onClick={openWhatsApp}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition shrink-0"
              title="Compartilhar no WhatsApp"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </button>
            <button
              onClick={copyClientLink}
              className="btn-secondary-tactile flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl shrink-0"
            >
              <Share2 className="h-3.5 w-3.5 text-zinc-700" />
              <span>Copiar Link</span>
            </button>
            <button
              onClick={() => setIsRegenerateModalOpen(true)}
              className="btn-secondary-tactile flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl shrink-0"
              title="Regenerar link de acesso do cliente caso tenha vazado"
            >
              <RefreshCw className="h-3.5 w-3.5 text-zinc-700" />
              <span>Regenerar</span>
            </button>
            <Link
              href={`/acompanhar/${project.magicToken}?preview=true`}
              className="btn-tactile flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl shadow-md shrink-0"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Ver como Cliente</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        {/* Banner do Projeto com Progresso Ponderado */}
        <div className="bg-white mb-8 rounded-2xl sm:rounded-3xl p-6 sm:p-7 shadow-sm border border-zinc-200/90">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                Resumo da Obra
              </span>
              <h2 className="font-serif-editorial text-2xl font-bold text-zinc-900">{project.name}</h2>
              <p className="text-xs text-zinc-600">
                Cliente: <strong className="text-zinc-900">{project.clientName || "Não informado"}</strong> • Início:{" "}
                {project.startDateExpected
                  ? new Date(project.startDateExpected).toLocaleDateString("pt-BR")
                  : "A definir"}{" "}
                • Término:{" "}
                {project.endDateExpected
                  ? new Date(project.endDateExpected).toLocaleDateString("pt-BR")
                  : "A definir"}
              </p>
            </div>

            <div className="w-full md:w-80">
              <div className="flex justify-between text-xs mb-2 font-bold text-zinc-900">
                <span>Progresso Ponderado Real</span>
                <span className="text-zinc-900 font-mono">{project.progress?.percentage || 0}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-100 border border-zinc-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#18181B] to-zinc-600 progress-animated"
                  style={{ width: `${project.progress?.percentage || 0}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-zinc-500 text-right font-medium">
                {project.progress?.completedStages || 0} de {project.progress?.totalStages || 0} fases concluídas
              </p>
            </div>
          </div>
        </div>

        {/* Abas de Navegação Táteis */}
        <div className="mb-6 grid grid-cols-3 gap-1.5 rounded-2xl bg-zinc-100 p-1.5 border border-zinc-200">
          <button
            onClick={() => setActiveTab("stages")}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl py-2 px-1 text-[11px] sm:text-xs font-bold transition text-center ${
              activeTab === "stages"
                ? "bg-white text-zinc-900 shadow-sm border border-zinc-200/60"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <Clock className="h-3.5 w-3.5 shrink-0 text-zinc-700" />
            <span className="truncate">Etapas ({project.stages?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab("updates")}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl py-2 px-1 text-[11px] sm:text-xs font-bold transition text-center ${
              activeTab === "updates"
                ? "bg-white text-zinc-900 shadow-sm border border-zinc-200/60"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <Send className="h-3.5 w-3.5 shrink-0 text-zinc-700" />
            <span className="truncate">Diário ({project.updates?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab("documents")}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl py-2 px-1 text-[11px] sm:text-xs font-bold transition text-center ${
              activeTab === "documents"
                ? "bg-white text-zinc-900 shadow-sm border border-zinc-200/60"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <Paperclip className="h-3.5 w-3.5 shrink-0 text-zinc-700" />
            <span className="truncate">Plantas ({project.documents?.length || 0})</span>
          </button>
        </div>

        {/* Conteúdo da Aba: Fases & Cronograma */}
        {activeTab === "stages" && (
          <div className="space-y-4 tab-content-fade">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-zinc-500 font-medium">
                Altere o status das etapas para atualizar automaticamente o progresso do cliente.
              </p>
              <button
                onClick={() => setIsStageModalOpen(true)}
                className="btn-tactile self-start sm:self-auto flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Adicionar Etapa</span>
              </button>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-zinc-200/90 divide-y divide-zinc-100">
              {project.stages?.map((stage: any, index: number) => {
                const isDelayed =
                  stage.status !== "COMPLETED" &&
                  stage.dateExpectedEnd &&
                  new Date(stage.dateExpectedEnd) < new Date();

                return (
                  <div
                    key={stage.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-50/70 transition interactive-item"
                  >
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors ${
                          stage.status === "COMPLETED"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                            : stage.status === "IN_PROGRESS"
                            ? "bg-zinc-900 text-white border-zinc-900"
                            : "bg-zinc-100 text-zinc-600 border-zinc-300"
                        }`}
                      >
                        {stage.status === "COMPLETED" ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <span>{index + 1}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-zinc-900 text-sm sm:text-base leading-snug">
                          {stage.name}
                        </h4>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500 mt-1">
                          <span className="font-bold text-zinc-700">Peso {stage.weight}</span>
                          <span>•</span>
                          <span>
                            {stage.dateExpectedStart
                              ? new Date(stage.dateExpectedStart).toLocaleDateString("pt-BR")
                              : "—"}{" "}
                            até{" "}
                            {stage.dateExpectedEnd
                              ? new Date(stage.dateExpectedEnd).toLocaleDateString("pt-BR")
                              : "—"}
                          </span>
                          {isDelayed && (
                            <>
                              <span>•</span>
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200">
                                <AlertTriangle className="h-3 w-3" /> Atrasada
                              </span>
                            </>
                          )}
                        </div>
                        {stage.description && (
                          <p className="text-[11px] text-zinc-500 mt-0.5">{stage.description}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                      <select
                        value={stage.status}
                        onChange={(e) => handleUpdateStageStatus(stage.id, e.target.value)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold border focus:outline-none transition cursor-pointer ${
                          stage.status === "COMPLETED"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : stage.status === "IN_PROGRESS"
                            ? "bg-zinc-900 text-white border-zinc-900"
                            : "bg-zinc-50 text-zinc-700 border-zinc-200"
                        }`}
                      >
                        <option value="NOT_STARTED" className="bg-white text-zinc-900">Não Iniciada</option>
                        <option value="IN_PROGRESS" className="bg-white text-zinc-900">Em Andamento</option>
                        <option value="COMPLETED" className="bg-white text-zinc-900">Concluída</option>
                      </select>
                      <button
                        onClick={() => setStageToDelete({ id: stage.id, name: stage.name })}
                        title="Excluir Etapa"
                        className="btn-secondary-tactile p-2 rounded-xl text-zinc-500 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Conteúdo da Aba: Diário de Obra */}
        {activeTab === "updates" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 tab-content-fade">
            {/* Formulário Novo Relato */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-200/90">
              <h3 className="font-serif-editorial text-base font-bold text-zinc-900 mb-4">Novo Relato no Diário</h3>
              <form onSubmit={handleCreateUpdate} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-900 mb-1">Título do Relato *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Concretagem da laje e alvenaria iniciada"
                    value={updateTitle}
                    onChange={(e) => setUpdateTitle(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-900 placeholder-zinc-400 focus:bg-white focus:border-zinc-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-900 mb-1">Descrição Detalhada</label>
                  <textarea
                    rows={3}
                    placeholder="Conte o que foi realizado na obra hoje..."
                    value={updateDescription}
                    onChange={(e) => setUpdateDescription(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-900 placeholder-zinc-400 focus:bg-white focus:border-zinc-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-900 mb-1">Vincular a uma Etapa</label>
                  <select
                    value={updateStageId}
                    onChange={(e) => setUpdateStageId(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-bold text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none"
                  >
                    <option value="">Geral / Sem etapa específica</option>
                    {project.stages?.map((stage: any) => (
                      <option key={stage.id} value={stage.id}>
                        {stage.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Upload de Fotos */}
                <div>
                  <label className="block text-xs font-bold text-zinc-900 mb-1">Fotos da Obra</label>
                  <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 px-4 py-3 text-xs font-bold text-zinc-700 transition hover:bg-zinc-100">
                    <ImageIcon className="h-4 w-4 text-zinc-600" />
                    <span>Escolher fotos do computador / celular</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>

                  {/* Previews de Fotos */}
                  {selectedPhotos.length > 0 && (
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {selectedPhotos.map((photoUrl, idx) => (
                        <div key={idx} className="group relative h-16 w-full rounded-xl overflow-hidden border border-zinc-200 shadow-xs">
                          <img src={photoUrl} alt="Preview" className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/80 text-white text-[10px] transition hover:bg-rose-600"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="clientVisible"
                    checked={visibleToClient}
                    onChange={(e) => setVisibleToClient(e.target.checked)}
                    className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
                  />
                  <label htmlFor="clientVisible" className="text-xs font-bold text-zinc-900 cursor-pointer">
                    Visível no portal do cliente
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submittingUpdate}
                  className="btn-tactile flex w-full items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-xl disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{submittingUpdate ? "Publicando..." : "Publicar Relato"}</span>
                </button>
              </form>
            </div>

            {/* Timeline do Diário */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-serif-editorial text-base font-bold text-zinc-900">Histórico de Publicações</h3>

              {project.updates?.length === 0 ? (
                <div className="bg-white rounded-2xl border-2 border-dashed border-zinc-200 p-8 text-center text-xs text-zinc-500">
                  Nenhum relato publicado no diário ainda. Adicione o primeiro no formulário ao lado!
                </div>
              ) : (
                <div className="space-y-4">
                  {project.updates?.map((up: any) => (
                    <div key={up.id} className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-zinc-200/90 hover:border-zinc-300 transition">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-serif-editorial text-sm sm:text-base font-bold text-zinc-900">{up.title}</h4>
                            {up.visibleToClient ? (
                              <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                                <Eye className="h-3 w-3" /> Visível pro cliente
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-bold text-zinc-600 border border-zinc-200">
                                <Lock className="h-3 w-3" /> Privado do escritório
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-zinc-500">
                            {new Date(up.createdAt).toLocaleDateString("pt-BR")} às{" "}
                            {new Date(up.createdAt).toLocaleTimeString("pt-BR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}{" "}
                            • Publicado por {up.author?.name || "Arquiteta"}
                            {up.stage?.name && (
                              <span className="ml-2 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-bold text-zinc-700 border border-zinc-200">
                                Etapa: {up.stage.name}
                              </span>
                            )}
                          </p>
                        </div>

                        {/* Ações Rápidas: Editar e Excluir */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleStartEditUpdate(up)}
                            className="btn-secondary-tactile p-1.5 rounded-xl text-zinc-600 hover:text-zinc-900"
                            title="Editar Relato"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setUpdateToDelete({ id: up.id, title: up.title })}
                            className="btn-secondary-tactile p-1.5 rounded-xl text-zinc-600 hover:text-rose-600"
                            title="Excluir Relato"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {up.description && (
                        <p className="mt-3 text-xs sm:text-sm text-zinc-700 leading-relaxed">{up.description}</p>
                      )}

                      {/* Fotos do Relato */}
                      {((up.photos && up.photos.length > 0) || (up.images && up.images.length > 0)) && (
                        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                          {(up.photos || up.images || []).map((photo: any, pIdx: number) => {
                            const url = typeof photo === "string" ? photo : photo.photoUrl || photo.url;
                            return (
                              <div key={photo.id || pIdx} className="h-28 w-full rounded-xl overflow-hidden border border-zinc-200 bg-zinc-100 shadow-xs relative flex items-center justify-center">
                                <img
                                  src={url}
                                  alt="Foto da obra"
                                  className="h-full w-full object-cover hover:scale-105 transition duration-300"
                                  onError={(e) => {
                                    // Fallback elegante caso a URL externa falhe
                                    e.currentTarget.style.display = "none";
                                  }}
                                />
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-400 p-2 -z-0">
                                  <ImageIcon className="h-6 w-6 mb-1 text-zinc-300" />
                                  <span className="text-[10px] text-zinc-400 font-medium text-center">Registro Fotográfico</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Conteúdo da Aba: Documentos */}
        {activeTab === "documents" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 tab-content-fade">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-200/90">
              <h3 className="font-serif-editorial text-base font-bold text-zinc-900 mb-4">Disponibilizar Documento / Planta</h3>
              <form onSubmit={handleCreateDocument} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-900 mb-1">Nome do Arquivo / Prancha *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Planta Baixa Executiva - Revisão 03"
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-900 placeholder-zinc-400 focus:bg-white focus:border-zinc-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-900 mb-1">Categoria</label>
                  <select
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-bold text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none"
                  >
                    <option value="PLANTA_BAIXA">Planta Baixa / Arquitetônico</option>
                    <option value="PROJETO_EXECUTIVO">Projeto Executivo</option>
                    <option value="ELETRICA_HIDRAULICA">Elétrica & Hidráulica</option>
                    <option value="MEMORIAL_DESCRITIVO">Memorial Descritivo</option>
                    <option value="CONTRATO">Contrato / Orçamento</option>
                    <option value="OUTRO">Outros</option>
                  </select>
                </div>

                {/* Upload Direto de PDF/Documento */}
                <div>
                  <label className="block text-xs font-bold text-zinc-900 mb-1">Arquivo do Computador / Celular</label>
                  
                  <div className="mt-1 flex flex-col gap-2">
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 px-4 py-3 text-xs font-bold text-zinc-700 transition hover:bg-zinc-100">
                      <Paperclip className="h-4 w-4" />
                      <span>{docUrl ? "✓ Arquivo carregado com sucesso" : "Escolher PDF / Arquivo"}</span>
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const formData = new FormData();
                          formData.append("file", file);
                          try {
                            const res = await fetch("/api/upload", {
                              method: "POST",
                              body: formData,
                            });
                            if (!res.ok) throw new Error("Erro no upload");
                            const data = await res.json();
                            setDocUrl(data.url);
                            if (!docName) setDocName(file.name);
                            showToast("Arquivo carregado!");
                          } catch {
                            alert("Falha ao carregar arquivo.");
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submittingDoc || !docUrl}
                  className="btn-tactile flex w-full items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-xl disabled:opacity-50"
                >
                  <Paperclip className="h-3.5 w-3.5" />
                  <span>{submittingDoc ? "Anexando..." : "Disponibilizar Documento"}</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-serif-editorial text-base font-bold text-zinc-900">Documentos Disponíveis para o Cliente</h3>

              {project.documents?.length === 0 ? (
                <div className="bg-white rounded-2xl border-2 border-dashed border-zinc-200 p-8 text-center text-xs text-zinc-500">
                  Nenhum documento ou planta anexado ainda.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {project.documents?.map((doc: any) => (
                    <div
                      key={doc.id}
                      className="bg-white flex items-center justify-between rounded-2xl p-4 shadow-sm border border-zinc-200/90 hover:border-zinc-300 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-800 border border-zinc-200">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="font-serif-editorial text-xs font-bold text-zinc-900 line-clamp-1">{doc.name}</h4>
                          <p className="text-[10px] text-zinc-500 uppercase font-bold">{String(doc.type || doc.category || "DOCUMENTO").replace("_", " ")}</p>
                        </div>
                      </div>

                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary-tactile px-3 py-1.5 text-xs font-bold rounded-xl"
                      >
                        Abrir
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Modal Adicionar Etapa Customizada */}
      {isStageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm modal-overlay-fade">
          <div className="bg-white modal-card-slide w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4 border border-zinc-200">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h3 className="font-serif-editorial text-base font-bold text-zinc-900">Nova Etapa na Obra</h3>
              <button onClick={() => setIsStageModalOpen(false)} className="text-zinc-500 hover:text-zinc-900 p-1">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStage} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-zinc-900 mb-1">Nome da Etapa *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Piscina & Área Gourmet"
                  value={newStageName}
                  onChange={(e) => setNewStageName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-900 placeholder-zinc-400 focus:bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-900 mb-1">Descrição (Opcional)</label>
                <input
                  type="text"
                  placeholder="Ex: Escavação, impermeabilização e instalação de pastilhas"
                  value={newStageDescription}
                  onChange={(e) => setNewStageDescription(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-900 placeholder-zinc-400 focus:bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-900 mb-1">
                  Peso no Cálculo Ponderado (1 a 10) *
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  required
                  value={newStageWeight}
                  onChange={(e) => setNewStageWeight(Number(e.target.value))}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs font-bold text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-900 mb-1">Início Previsto</label>
                  <input
                    type="date"
                    value={newStageStartDate}
                    onChange={(e) => setNewStageStartDate(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-bold text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-900 mb-1">Término Previsto</label>
                  <input
                    type="date"
                    value={newStageEndDate}
                    onChange={(e) => setNewStageEndDate(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-bold text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setIsStageModalOpen(false)}
                  className="btn-secondary-tactile px-4 py-2 text-xs font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submittingStage}
                  className="btn-tactile px-5 py-2 text-xs font-bold rounded-xl disabled:opacity-50"
                >
                  {submittingStage ? "Adicionando..." : "Salvar Etapa"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Customizado de Exclusão de Etapa */}
      {stageToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm modal-overlay-fade">
          <div className="bg-white modal-card-slide w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4 border border-zinc-200">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-200">
                <Trash2 className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
                  Confirmar Ação
                </span>
                <h3 className="font-serif-editorial text-lg font-bold text-zinc-900 mt-0.5">
                  Excluir Etapa da Obra?
                </h3>
                <p className="mt-2 text-xs text-zinc-600 leading-relaxed">
                  Você está prestes a remover a etapa <strong className="text-zinc-900 font-bold">"{stageToDelete.name}"</strong> do cronograma. O progresso ponderado geral será recalculado automaticamente.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-zinc-100 pt-4">
              <button
                type="button"
                onClick={() => setStageToDelete(null)}
                disabled={deletingStage}
                className="btn-secondary-tactile px-4 py-2 text-xs font-bold rounded-xl"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteStage}
                disabled={deletingStage}
                className="btn-secondary-tactile px-4 py-2 text-xs font-bold rounded-xl text-rose-600 hover:bg-rose-50 border-rose-200"
              >
                {deletingStage ? "Excluindo..." : "Sim, Excluir Etapa"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Customizado de Exclusão de Relato do Diário */}
      {updateToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm modal-overlay-fade">
          <div className="bg-white modal-card-slide w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4 border border-zinc-200">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-200">
                <Trash2 className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
                  Confirmar Ação
                </span>
                <h3 className="font-serif-editorial text-lg font-bold text-zinc-900 mt-0.5">
                  Excluir Relato do Diário?
                </h3>
                <p className="mt-2 text-xs text-zinc-600 leading-relaxed">
                  Tem certeza que deseja apagar o relato <strong className="text-zinc-900 font-bold">"{updateToDelete.title}"</strong>? Ele será removido permanentemente do histórico e do portal do cliente.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-zinc-100 pt-4">
              <button
                type="button"
                onClick={() => setUpdateToDelete(null)}
                disabled={deletingUpdate}
                className="btn-secondary-tactile px-4 py-2 text-xs font-bold rounded-xl"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteUpdate}
                disabled={deletingUpdate}
                className="btn-secondary-tactile px-4 py-2 text-xs font-bold rounded-xl text-rose-600 hover:bg-rose-50 border-rose-200"
              >
                {deletingUpdate ? "Excluindo..." : "Sim, Excluir Relato"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Customizado de Edição de Relato do Diário */}
      {editingUpdate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm modal-overlay-fade">
          <div className="bg-white modal-card-slide w-full max-w-lg rounded-2xl p-6 shadow-2xl space-y-4 border border-zinc-200">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-800 border border-zinc-200">
                  <Edit className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-serif-editorial text-base font-bold text-zinc-900">
                    Editar Relato do Diário
                  </h3>
                  <p className="text-[11px] text-zinc-500">Atualize título, fotos ou visibilidade para o cliente</p>
                </div>
              </div>
              <button
                onClick={() => setEditingUpdate(null)}
                className="text-zinc-500 hover:text-zinc-900 p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-900 mb-1">Título do Relato *</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-900 mb-1">Descrição Detalhada</label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-900 mb-1">Vincular a uma Etapa</label>
                <select
                  value={editStageId}
                  onChange={(e) => setEditStageId(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-bold text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none"
                >
                  <option value="">Geral / Sem etapa específica</option>
                  {project.stages?.map((stage: any) => (
                    <option key={stage.id} value={stage.id}>
                      {stage.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Upload / Gerenciamento de Fotos no Modo Edição */}
              <div>
                <label className="block text-xs font-bold text-zinc-900 mb-1">Fotos do Relato</label>
                <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 px-4 py-2.5 text-xs font-bold text-zinc-700 transition hover:bg-zinc-100">
                  <ImageIcon className="h-4 w-4 text-zinc-600" />
                  <span>Adicionar mais fotos</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleEditFileUpload}
                    className="hidden"
                  />
                </label>

                {editPhotos.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {editPhotos.map((photoUrl, idx) => (
                      <div key={idx} className="group relative h-16 w-full rounded-xl overflow-hidden border border-zinc-200 shadow-xs">
                        <img src={photoUrl} alt="Preview" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveEditImage(idx)}
                          className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/80 text-white text-[10px] transition hover:bg-rose-600"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="editClientVisible"
                  checked={editVisibleToClient}
                  onChange={(e) => setEditVisibleToClient(e.target.checked)}
                  className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
                />
                <label htmlFor="editClientVisible" className="text-xs font-bold text-zinc-900 cursor-pointer">
                  Visível no portal do cliente
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setEditingUpdate(null)}
                  className="btn-secondary-tactile px-4 py-2 text-xs font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="btn-tactile px-5 py-2 text-xs font-bold rounded-xl disabled:opacity-50"
                >
                  {savingEdit ? "Salvando..." : "Salvar Alterações"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🛡️ Modal de Confirmação: Regenerar Magic Link do Cliente */}
      {isRegenerateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm modal-overlay-fade">
          <div className="bg-white modal-card-slide w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-5 border border-zinc-200">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-serif-editorial text-base font-bold text-zinc-900">
                    Regenerar Link do Cliente?
                  </h3>
                  <p className="text-[11px] text-zinc-500">Revogação imediata do link anterior</p>
                </div>
              </div>
              <button
                onClick={() => setIsRegenerateModalOpen(false)}
                className="text-zinc-500 hover:text-zinc-900 p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900 space-y-1.5 leading-relaxed">
              <p className="font-bold">⚠️ Atenção: Ação Irreversível</p>
              <p>
                Ao gerar um novo link de acesso exclusivo, o link anterior compartilhado com{" "}
                <strong>{project.clientName || "o cliente"}</strong> deixará de funcionar imediatamente.
              </p>
              <p className="text-[11px] text-amber-800">
                Recomendado caso o link tenha sido enviado para a pessoa errada ou vazado em grupos.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => setIsRegenerateModalOpen(false)}
                className="btn-secondary-tactile px-4 py-2 text-xs font-bold rounded-xl"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={regeneratingToken}
                onClick={handleRegenerateToken}
                className="btn-tactile flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${regeneratingToken ? "animate-spin" : ""}`} />
                <span>{regeneratingToken ? "Regenerando..." : "Sim, Gerar Novo Link"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
