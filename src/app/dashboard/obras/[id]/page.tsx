"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  Image as ImageIcon,
  FileText,
  Eye,
  EyeOff,
  Send,
  Share2,
  Sparkles,
  ExternalLink,
  Trash2,
  Paperclip,
  Edit3,
} from "lucide-react";

export default function ProjectDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const projectId = resolvedParams.id;
  const router = useRouter();

  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"stages" | "updates" | "documents">("stages");

  // Modal / Form Adicionar Nova Etapa Customizada
  const [isAddStageOpen, setIsAddStageOpen] = useState(false);
  const [newStageName, setNewStageName] = useState("");
  const [newStageWeight, setNewStageWeight] = useState("2");
  const [newStageEndDate, setNewStageEndDate] = useState("");
  const [submittingStage, setSubmittingStage] = useState(false);

  // Modal / Form Diário de Obra
  const [updateTitle, setUpdateTitle] = useState("");
  const [updateDesc, setUpdateDesc] = useState("");
  const [updateStageId, setUpdateStageId] = useState("");
  const [updateImageUrl, setUpdateImageUrl] = useState("");
  const [updateImages, setUpdateImages] = useState<string[]>([]);
  const [updateVisibleToClient, setUpdateVisibleToClient] = useState(true);
  const [submittingUpdate, setSubmittingUpdate] = useState(false);

  // Modal Documento
  const [docName, setDocName] = useState("");
  const [docType, setDocType] = useState("BLUEPRINT");
  const [docUrl, setDocUrl] = useState("");
  const [submittingDoc, setSubmittingDoc] = useState(false);

  // Mensagens
  const [toastMsg, setToastMsg] = useState("");

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 4000);
  };

  useEffect(() => {
    fetchProject();
  }, [projectId]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/projects/${projectId}`);
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/");
          return;
        }
        throw new Error("Obra não encontrada");
      }
      const data = await res.json();
      setProject(data.project);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Criar nova etapa customizada
  const handleCreateStage = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingStage(true);

    try {
      const res = await fetch(`/api/projects/${projectId}/stages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newStageName,
          weight: Number(newStageWeight) || 1,
          dateExpectedEnd: newStageEndDate || null,
        }),
      });

      if (!res.ok) throw new Error("Erro ao criar etapa customizada.");

      setNewStageName("");
      setNewStageEndDate("");
      setIsAddStageOpen(false);
      showToast("Nova etapa customizada adicionada à obra!");
      fetchProject();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmittingStage(false);
    }
  };

  // Excluir etapa
  const handleDeleteStage = async (stageId: string, stageName: string) => {
    if (!confirm(`Deseja realmente excluir a etapa "${stageName}"?`)) return;

    try {
      const res = await fetch(`/api/projects/${projectId}/stages?stageId=${stageId}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Erro ao excluir etapa.");

      showToast(`Etapa "${stageName}" excluída com sucesso!`);
      fetchProject();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Alterar status/percentual de etapa
  const handleUpdateStageStatus = async (stageId: string, newStatus: string, newPercent?: number) => {
    try {
      const res = await fetch(`/api/projects/${projectId}/stages`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stageId,
          status: newStatus,
          completionPercent: newPercent,
        }),
      });

      if (!res.ok) throw new Error("Erro ao atualizar etapa.");

      showToast("Etapa atualizada e registrado no Diário de Obras!");
      fetchProject();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Upload direto de imagem do computador/celular
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) throw new Error("Falha no upload da foto.");

        const data = await res.json();
        setUpdateImages((prev) => [...prev, data.url]);
      }
      showToast("Foto(s) carregada(s) com sucesso!");
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setUpdateImages((prev) => prev.filter((_, i) => i !== indexToRemove));
  };

  // Salvar publicação no Diário
  const handleCreateUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingUpdate(true);

    try {
      const res = await fetch(`/api/projects/${projectId}/updates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: updateTitle,
          description: updateDesc,
          stageId: updateStageId || null,
          images: updateImages,
          visibleToClient: updateVisibleToClient,
        }),
      });

      if (!res.ok) throw new Error("Erro ao salvar atualização.");

      setUpdateTitle("");
      setUpdateDesc("");
      setUpdateImages([]);
      showToast("Atualização publicada com sucesso no Diário!");
      fetchProject();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmittingUpdate(false);
    }
  };

  // Salvar Documento
  const handleCreateDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingDoc(true);

    try {
      const res = await fetch(`/api/projects/${projectId}/documents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: docName,
          type: docType,
          fileUrl: docUrl || "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
        }),
      });

      if (!res.ok) throw new Error("Erro ao anexar documento.");

      setDocName("");
      setDocUrl("");
      showToast("Documento anexado com sucesso!");
      fetchProject();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmittingDoc(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060913] text-slate-400">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-teal-500 border-t-transparent" />
          <span>Carregando dados da obra...</span>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060913] text-white">
        <p>Obra não encontrada.</p>
        <Link href="/dashboard" className="mt-4 text-teal-400 hover:underline">
          Voltar ao painel
        </Link>
      </div>
    );
  }

  const clientPortalUrl = `/acompanhar/${project.magicToken}`;

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 selection:bg-teal-500 selection:text-white">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl border border-teal-500/40 bg-teal-950/95 px-4 py-3 text-xs font-semibold text-teal-200 shadow-2xl backdrop-blur-md">
          <Sparkles className="h-4 w-4 text-teal-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header Superior */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#060913]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="font-heading text-base font-bold text-white leading-tight">{project.name}</h1>
              <p className="text-xs text-slate-400">Cliente: {project.clientName || "Não informado"}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={clientPortalUrl}
              className="flex items-center gap-1.5 rounded-xl border border-teal-500/30 bg-teal-950/40 px-3.5 py-2 text-xs font-semibold text-teal-300 transition hover:bg-teal-900/50"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Ver como Cliente</span>
              <ExternalLink className="h-3 w-3" />
            </Link>

            <button
              onClick={() => {
                navigator.clipboard.writeText(window.location.origin + clientPortalUrl);
                showToast("Link do cliente copiado para a área de transferência!");
              }}
              className="flex items-center gap-1.5 rounded-xl bg-teal-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-md shadow-teal-500/20 transition hover:bg-teal-400"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Copiar Link do Cliente</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Banner com Capa e Progresso Geral */}
        <div className="relative mb-8 overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900/90 to-[#0b1120] p-6 md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-teal-950 px-3 py-0.5 text-xs font-semibold text-teal-400 border border-teal-800/40">
                  {project.status === "IN_PROGRESS" ? "Em Andamento" : project.status}
                </span>
                <span className="text-xs text-slate-400">• {project.address || "Local não informado"}</span>
              </div>
              <h2 className="font-heading mt-3 text-3xl font-extrabold text-white">
                {project.progress?.percentage || 0}% Concluído
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Progresso ponderado baseado nas {project.stages.length} etapas customizadas desta obra.
              </p>
            </div>

            {/* Barra de Progresso Grande */}
            <div className="w-full md:max-w-md">
              <div className="mb-2 flex justify-between text-xs font-semibold text-slate-300">
                <span>Evolução da Obra</span>
                <span className="font-bold text-teal-400">{project.progress?.percentage || 0}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-700"
                  style={{ width: `${project.progress?.percentage || 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Tabs de Navegação */}
        <div className="mb-6 flex border-b border-slate-800">
          <button
            onClick={() => setActiveTab("stages")}
            className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs sm:text-sm font-bold transition ${
              activeTab === "stages"
                ? "border-teal-400 text-teal-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>Etapas Customizáveis ({project.stages.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("updates")}
            className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs sm:text-sm font-bold transition ${
              activeTab === "updates"
                ? "border-teal-400 text-teal-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <ImageIcon className="h-4 w-4" />
            <span>Diário de Obra ({project.updates.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("documents")}
            className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs sm:text-sm font-bold transition ${
              activeTab === "documents"
                ? "border-teal-400 text-teal-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>Documentos & Plantas ({project.documents.length})</span>
          </button>
        </div>

        {/* TAB 1: ETAPAS & CRONOGRAMA CUSTOMIZÁVEIS */}
        {activeTab === "stages" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
              <div className="text-xs text-slate-300">
                🛠️ <strong className="text-white">Etapas 100% Customizáveis:</strong> Você pode adicionar, renomear ou remover etapas para atender o escopo específico deste projeto (ex: Piscina, Fachada, Paisagismo, etc).
              </div>

              <button
                onClick={() => setIsAddStageOpen(true)}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-teal-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-teal-400 transition shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>Adicionar Nova Etapa</span>
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/40">
              <div className="divide-y divide-slate-800/80">
                {project.stages.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400">
                    Nenhuma etapa cadastrada ainda nesta obra. Clique no botão acima para adicionar!
                  </div>
                ) : (
                  project.stages.map((stage: any, index: number) => {
                    const isCompleted = stage.status === "COMPLETED";
                    const isInProgress = stage.status === "IN_PROGRESS";
                    const isDelayed =
                      stage.dateExpectedEnd &&
                      new Date(stage.dateExpectedEnd) < new Date() &&
                      !isCompleted;

                    return (
                      <div
                        key={stage.id}
                        className="flex flex-col justify-between gap-4 p-4 sm:p-5 transition hover:bg-slate-850/30 md:flex-row md:items-center"
                      >
                        <div className="flex items-start gap-3.5">
                          <div
                            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              isCompleted
                                ? "bg-emerald-500 text-slate-950"
                                : isInProgress
                                ? "bg-teal-500/20 text-teal-400 border border-teal-500/40"
                                : "bg-slate-800 text-slate-400"
                            }`}
                          >
                            {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : index + 1}
                          </div>

                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-heading text-sm sm:text-base font-bold text-white">{stage.name}</h4>
                              <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                                Peso: {stage.weight}
                              </span>
                              {isDelayed && (
                                <span className="flex items-center gap-1 rounded bg-rose-950/80 px-2 py-0.5 text-[10px] font-semibold text-rose-300 border border-rose-800/50">
                                  <AlertTriangle className="h-3 w-3" />
                                  Atrasada
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-slate-400">
                              {stage.dateExpectedEnd
                                ? `Previsão de término: ${new Date(stage.dateExpectedEnd).toLocaleDateString("pt-BR")}`
                                : "Sem data limite cadastrada"}
                            </p>
                          </div>
                        </div>

                        {/* Ações de Status e Exclusão */}
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => handleUpdateStageStatus(stage.id, "NOT_STARTED", 0)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                              stage.status === "NOT_STARTED"
                                ? "bg-slate-800 text-white border border-slate-700"
                                : "text-slate-400 hover:bg-slate-800"
                            }`}
                          >
                            Não Iniciada
                          </button>

                          <button
                            onClick={() => handleUpdateStageStatus(stage.id, "IN_PROGRESS", 50)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                              stage.status === "IN_PROGRESS"
                                ? "bg-teal-950 text-teal-300 border border-teal-800 font-semibold"
                                : "text-slate-400 hover:bg-slate-800"
                            }`}
                          >
                            Em Andamento (50%)
                          </button>

                          <button
                            onClick={() => handleUpdateStageStatus(stage.id, "COMPLETED", 100)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                              isCompleted
                                ? "bg-emerald-600 text-white font-semibold"
                                : "text-slate-400 hover:bg-slate-800"
                            }`}
                          >
                            Concluir (100%)
                          </button>

                          <button
                            onClick={() => handleDeleteStage(stage.id, stage.name)}
                            title="Excluir Etapa"
                            className="rounded-lg p-2 text-slate-500 hover:bg-rose-950/60 hover:text-rose-400 transition"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DIÁRIO DE OBRA */}
        {activeTab === "updates" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Formulário de Nova Publicação */}
            <div className="rounded-2xl border border-slate-850 bg-slate-900/60 p-6">
              <h3 className="font-heading text-base font-bold text-white">Nova Atualização no Diário</h3>
              <p className="text-xs text-slate-400">Registre fotos e o andamento para o cliente.</p>

              <form onSubmit={handleCreateUpdate} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300">Título do Relato *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Assentamento do piso concluído"
                    value={updateTitle}
                    onChange={(e) => setUpdateTitle(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">Vincular a uma Etapa</label>
                  <select
                    value={updateStageId}
                    onChange={(e) => setUpdateStageId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-500 focus:outline-none"
                  >
                    <option value="">Geral / Nenhuma etapa específica</option>
                    {project.stages.map((st: any) => (
                      <option key={st.id} value={st.id}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">Descrição Detalhada *</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Explique o que foi feito hoje no canteiro de obras..."
                    value={updateDesc}
                    onChange={(e) => setUpdateDesc(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                {/* Upload Direto de Fotos da Galeria/Câmera */}
                <div>
                  <label className="block text-xs font-medium text-slate-300">Fotos da Obra</label>
                  
                  <div className="mt-1.5 flex flex-col gap-2">
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-teal-500/50 bg-teal-950/20 px-4 py-3 text-xs font-semibold text-teal-300 transition hover:bg-teal-950/40 hover:border-teal-400">
                      <ImageIcon className="h-4 w-4 text-teal-400" />
                      <span>{uploadingImage ? "Enviando foto..." : "📸 Escolher fotos do computador / celular"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={uploadingImage}
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {updateImages.length > 0 && (
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {updateImages.map((img, idx) => (
                        <div key={idx} className="group relative h-20 overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
                          <img src={img} alt="Preview" className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-white text-[10px] opacity-90 transition hover:scale-110 hover:opacity-100"
                            title="Remover foto"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Toggle Visível para Cliente */}
                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="flex items-center gap-2">
                    {updateVisibleToClient ? (
                      <Eye className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-amber-400" />
                    )}
                    <div>
                      <p className="text-xs font-semibold text-white">
                        {updateVisibleToClient ? "Visível para o Cliente" : "Nota Interna (Privado)"}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {updateVisibleToClient ? "Aparecerá no link do cliente" : "Apenas o escritório enxerga"}
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={updateVisibleToClient}
                    onChange={(e) => setUpdateVisibleToClient(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-700 text-teal-500 focus:ring-teal-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingUpdate}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-400 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  <span>{submittingUpdate ? "Publicando..." : "Publicar no Diário"}</span>
                </button>
              </form>
            </div>

            {/* Feed de Atualizações */}
            <div className="space-y-4 lg:col-span-2">
              <h3 className="font-heading text-base font-bold text-white">Histórico do Diário</h3>

              {project.updates.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-800 p-8 text-center text-xs text-slate-400">
                  Nenhuma publicação no diário de obra ainda.
                </div>
              ) : (
                project.updates.map((update: any) => {
                  let images: string[] = [];
                  try {
                    images = typeof update.imagesJson === "string" ? JSON.parse(update.imagesJson) : update.imagesJson || [];
                  } catch {
                    images = [];
                  }

                  return (
                    <div
                      key={update.id}
                      className="rounded-2xl border border-slate-850 bg-slate-900/50 p-5 transition hover:border-slate-800"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-heading text-base font-bold text-white">{update.title}</h4>
                            {!update.visibleToClient && (
                              <span className="rounded bg-amber-950/80 px-2 py-0.5 text-[10px] font-semibold text-amber-300 border border-amber-800/40">
                                🔒 Apenas Interno
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-slate-400">
                            {new Date(update.createdAt).toLocaleString("pt-BR")}
                            {update.stage?.name && ` • Etapa: ${update.stage.name}`}
                          </p>
                        </div>
                      </div>

                      <p className="mt-3 text-sm text-slate-300 leading-relaxed">{update.description}</p>

                      {images.length > 0 && (
                        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                          {images.map((img, i) => (
                            <div key={i} className="group relative h-36 overflow-hidden rounded-xl bg-slate-950">
                              <img
                                src={img}
                                alt="Foto do diário"
                                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 3: DOCUMENTOS */}
        {activeTab === "documents" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Formulário de Documento */}
            <div className="rounded-2xl border border-slate-850 bg-slate-900/60 p-6">
              <h3 className="font-heading text-base font-bold text-white">Anexar Documento</h3>
              <p className="text-xs text-slate-400">Plantas, memoriais, orçamentos e contratos.</p>

              <form onSubmit={handleCreateDocument} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300">Nome do Arquivo *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Planta Baixa Humanizada R04.pdf"
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">Tipo de Documento</label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-500 focus:outline-none"
                  >
                    <option value="BLUEPRINT">Planta / Projeto Arquitetônico</option>
                    <option value="CONTRACT">Contrato / Acordo</option>
                    <option value="BUDGET">Orçamento / Tabela de Preços</option>
                    <option value="REPORT">Memorial Descritivo / Laudo</option>
                    <option value="OTHER">Outros</option>
                  </select>
                </div>

                {/* Upload Direto de PDF/Documento */}
                <div>
                  <label className="block text-xs font-medium text-slate-300">Arquivo do Computador / Celular</label>
                  
                  <div className="mt-1 flex flex-col gap-2">
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-teal-500/50 bg-teal-950/20 px-4 py-3 text-xs font-semibold text-teal-300 transition hover:bg-teal-950/40 hover:border-teal-400">
                      <Paperclip className="h-4 w-4 text-teal-400" />
                      <span>{docUrl ? "✓ Arquivo carregado com sucesso" : "📄 Escolher PDF / Arquivo"}</span>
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
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-400 disabled:opacity-50"
                >
                  <Paperclip className="h-4 w-4" />
                  <span>{submittingDoc ? "Anexando..." : "Disponibilizar Documento"}</span>
                </button>
              </form>
            </div>

            {/* Lista de Documentos */}
            <div className="space-y-3 lg:col-span-2">
              <h3 className="font-heading text-base font-bold text-white">Documentos Disponibilizados</h3>

              {project.documents.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-800 p-8 text-center text-xs text-slate-400">
                  Nenhum documento anexado ainda.
                </div>
              ) : (
                project.documents.map((doc: any) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between rounded-2xl border border-slate-850 bg-slate-900/50 p-4 transition hover:bg-slate-850/40"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-950 text-teal-400 border border-teal-800/40">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-white">{doc.name}</h4>
                        <span className="text-xs text-slate-400">
                          {doc.type} • {new Date(doc.createdAt).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                    </div>

                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-500 hover:text-slate-950"
                    >
                      Visualizar / Download
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {/* Modal Adicionar Nova Etapa Customizada */}
      {isAddStageOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0d1322] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="font-heading text-base font-bold text-white">Adicionar Etapa Customizada</h3>
              <button onClick={() => setIsAddStageOpen(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateStage} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-300">Nome da Etapa *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Instalação de Piscina / Fachada Externa"
                  value={newStageName}
                  onChange={(e) => setNewStageName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300">Peso no Progresso (1 a 10)</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    required
                    value={newStageWeight}
                    onChange={(e) => setNewStageWeight(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">Previsão de Término</label>
                  <input
                    type="date"
                    value={newStageEndDate}
                    onChange={(e) => setNewStageEndDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddStageOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submittingStage}
                  className="rounded-xl bg-teal-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-teal-400 disabled:opacity-50"
                >
                  {submittingStage ? "Adicionando..." : "Salvar Etapa"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
