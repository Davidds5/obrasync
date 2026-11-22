"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { useProjectDetails } from "@/hooks/useProjectDetails";
import { ObraHeaderNav } from "@/components/dashboard/obra/ObraHeaderNav";
import { ObraSummaryCard } from "@/components/dashboard/obra/ObraSummaryCard";
import { ObraTabsNav, ObraTabType } from "@/components/dashboard/obra/ObraTabsNav";
import { ObraStagesTab } from "@/components/dashboard/obra/ObraStagesTab";
import { ObraUpdatesTab } from "@/components/dashboard/obra/ObraUpdatesTab";
import { ObraDocumentsTab } from "@/components/dashboard/obra/ObraDocumentsTab";
import { ObraModals } from "@/components/dashboard/obra/ObraModals";
import { BottomNavBar } from "@/components/navigation/BottomNavBar";
import { MobileAccountDrawer } from "@/components/navigation/MobileAccountDrawer";

export default function ProjectManagementPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const [activeTab, setActiveTab] = useState<ObraTabType>("stages");
  const [isAccountDrawerOpen, setIsAccountDrawerOpen] = useState(false);

  const {
    project,
    loading,
    toastMessage,
    showToast,
    isRegenerateModalOpen,
    setIsRegenerateModalOpen,
    regeneratingToken,
    handleRegenerateToken,
    generatingPdf,
    handleDownloadPdf,
    copyClientLink,
    openWhatsApp,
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
    docName,
    setDocName,
    docCategory,
    setDocCategory,
    docUrl,
    setDocUrl,
    submittingDoc,
    handleCreateDocument,
  } = useProjectDetails(projectId);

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

      {/* Header com Navegação e Ações Rápidas */}
      <ObraHeaderNav
        project={project}
        generatingPdf={generatingPdf}
        onDownloadPdf={handleDownloadPdf}
        onOpenWhatsApp={openWhatsApp}
        onCopyClientLink={copyClientLink}
        onOpenRegenerateModal={() => setIsRegenerateModalOpen(true)}
      />

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 pb-[calc(96px+env(safe-area-inset-bottom))]">
        <ObraSummaryCard project={project} />

        <ObraTabsNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          stagesCount={project.stages?.length || 0}
          updatesCount={project.updates?.length || 0}
          documentsCount={project.documents?.length || 0}
        />

        {activeTab === "stages" && (
          <ObraStagesTab
            stages={project.stages || []}
            onUpdateStatus={handleUpdateStageStatus}
            onOpenAddStageModal={() => setIsStageModalOpen(true)}
            onSelectStageToDelete={(st) => setStageToDelete(st)}
          />
        )}

        {activeTab === "updates" && (
          <ObraUpdatesTab
            stages={project.stages || []}
            updates={project.updates || []}
            updateTitle={updateTitle}
            setUpdateTitle={setUpdateTitle}
            updateDescription={updateDescription}
            setUpdateDescription={setUpdateDescription}
            updateStageId={updateStageId}
            setUpdateStageId={setUpdateStageId}
            visibleToClient={visibleToClient}
            setVisibleToClient={setVisibleToClient}
            selectedPhotos={selectedPhotos}
            submittingUpdate={submittingUpdate}
            onFileUpload={handleFileUpload}
            onRemoveImage={(idx) => setSelectedPhotos((prev) => prev.filter((_, i) => i !== idx))}
            onCreateUpdate={handleCreateUpdate}
            onStartEditUpdate={handleStartEditUpdate}
            onSelectUpdateToDelete={(up) => setUpdateToDelete(up)}
          />
        )}

        {activeTab === "documents" && (
          <ObraDocumentsTab
            documents={project.documents || []}
            docName={docName}
            setDocName={setDocName}
            docCategory={docCategory}
            setDocCategory={setDocCategory}
            docUrl={docUrl}
            setDocUrl={setDocUrl}
            submittingDoc={submittingDoc}
            onCreateDocument={handleCreateDocument}
            showToast={showToast}
          />
        )}
      </main>

      {/* Modais de Gerenciamento da Obra */}
      <ObraModals
        isStageModalOpen={isStageModalOpen}
        onCloseStageModal={() => setIsStageModalOpen(false)}
        newStageName={newStageName}
        setNewStageName={setNewStageName}
        newStageDescription={newStageDescription}
        setNewStageDescription={setNewStageDescription}
        newStageWeight={newStageWeight}
        setNewStageWeight={setNewStageWeight}
        newStageStartDate={newStageStartDate}
        setNewStageStartDate={setNewStageStartDate}
        newStageEndDate={newStageEndDate}
        setNewStageEndDate={setNewStageEndDate}
        submittingStage={submittingStage}
        onCreateStage={handleCreateStage}

        stageToDelete={stageToDelete}
        onCloseDeleteStageModal={() => setStageToDelete(null)}
        deletingStage={deletingStage}
        onConfirmDeleteStage={confirmDeleteStage}

        updateToDelete={updateToDelete}
        onCloseDeleteUpdateModal={() => setUpdateToDelete(null)}
        deletingUpdate={deletingUpdate}
        onConfirmDeleteUpdate={confirmDeleteUpdate}

        editingUpdate={editingUpdate}
        onCloseEditUpdateModal={() => setEditingUpdate(null)}
        editTitle={editTitle}
        setEditTitle={setEditTitle}
        editDescription={editDescription}
        setEditDescription={setEditDescription}
        editStageId={editStageId}
        setEditStageId={setEditStageId}
        editVisibleToClient={editVisibleToClient}
        setEditVisibleToClient={setEditVisibleToClient}
        editPhotos={editPhotos}
        savingEdit={savingEdit}
        onEditFileUpload={handleEditFileUpload}
        onRemoveEditImage={(idx) => setEditPhotos((prev) => prev.filter((_, i) => i !== idx))}
        onSaveEditUpdate={handleSaveEditUpdate}

        isRegenerateModalOpen={isRegenerateModalOpen}
        onCloseRegenerateModal={() => setIsRegenerateModalOpen(false)}
        regeneratingToken={regeneratingToken}
        onConfirmRegenerateToken={handleRegenerateToken}
        clientName={project.clientName}
        stages={project.stages || []}
      />

      {/* Barra Inferior Mobile (< 1024px) */}
      <BottomNavBar
        onOpenNewProject={() => router.push("/dashboard?new=true")}
        onOpenAccountMenu={() => setIsAccountDrawerOpen(true)}
      />

      {/* Drawer de Conta Mobile */}
      <MobileAccountDrawer
        isOpen={isAccountDrawerOpen}
        onClose={() => setIsAccountDrawerOpen(false)}
        tenant={null}
        user={null}
        onOpenDeleteAccount={() => router.push("/dashboard")}
        onLogout={async () => {
          await fetch("/api/auth/me", { method: "DELETE" });
          window.location.href = "/login";
        }}
      />
    </div>
  );
}
