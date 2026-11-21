"use client";

import { StageItem } from "./ObraStagesTab";
import { ObraStageModal } from "./ObraStageModal";
import { ObraDeleteStageModal } from "./ObraDeleteStageModal";
import { ObraDeleteUpdateModal } from "./ObraDeleteUpdateModal";
import { ObraEditUpdateModal } from "./ObraEditUpdateModal";
import { ObraRegenerateTokenModal } from "./ObraRegenerateTokenModal";

interface ObraModalsProps {
  // Modal Nova Etapa
  isStageModalOpen: boolean;
  onCloseStageModal: () => void;
  newStageName: string;
  setNewStageName: (v: string) => void;
  newStageDescription: string;
  setNewStageDescription: (v: string) => void;
  newStageWeight: number;
  setNewStageWeight: (v: number) => void;
  newStageStartDate: string;
  setNewStageStartDate: (v: string) => void;
  newStageEndDate: string;
  setNewStageEndDate: (v: string) => void;
  submittingStage: boolean;
  onCreateStage: (e: React.FormEvent) => void;

  // Modal Exclusão de Etapa
  stageToDelete: { id: string; name: string } | null;
  onCloseDeleteStageModal: () => void;
  deletingStage: boolean;
  onConfirmDeleteStage: () => void;

  // Modal Exclusão de Relato
  updateToDelete: { id: string; title: string } | null;
  onCloseDeleteUpdateModal: () => void;
  deletingUpdate: boolean;
  onConfirmDeleteUpdate: () => void;

  // Modal Edição de Relato
  editingUpdate: any;
  onCloseEditUpdateModal: () => void;
  editTitle: string;
  setEditTitle: (v: string) => void;
  editDescription: string;
  setEditDescription: (v: string) => void;
  editStageId: string;
  setEditStageId: (v: string) => void;
  editVisibleToClient: boolean;
  setEditVisibleToClient: (v: boolean) => void;
  editPhotos: string[];
  savingEdit: boolean;
  onEditFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveEditImage: (idx: number) => void;
  onSaveEditUpdate: (e: React.FormEvent) => void;

  // Modal Regeneração de Link
  isRegenerateModalOpen: boolean;
  onCloseRegenerateModal: () => void;
  regeneratingToken: boolean;
  onConfirmRegenerateToken: () => void;
  clientName?: string | null;
  stages: StageItem[];
}

export function ObraModals({
  isStageModalOpen,
  onCloseStageModal,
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
  onCreateStage,

  stageToDelete,
  onCloseDeleteStageModal,
  deletingStage,
  onConfirmDeleteStage,

  updateToDelete,
  onCloseDeleteUpdateModal,
  deletingUpdate,
  onConfirmDeleteUpdate,

  editingUpdate,
  onCloseEditUpdateModal,
  editTitle,
  setEditTitle,
  editDescription,
  setEditDescription,
  editStageId,
  setEditStageId,
  editVisibleToClient,
  setEditVisibleToClient,
  editPhotos,
  savingEdit,
  onEditFileUpload,
  onRemoveEditImage,
  onSaveEditUpdate,

  isRegenerateModalOpen,
  onCloseRegenerateModal,
  regeneratingToken,
  onConfirmRegenerateToken,
  clientName,
  stages,
}: ObraModalsProps) {
  return (
    <>
      <ObraStageModal
        isOpen={isStageModalOpen}
        onClose={onCloseStageModal}
        name={newStageName}
        setName={setNewStageName}
        description={newStageDescription}
        setDescription={setNewStageDescription}
        weight={newStageWeight}
        setWeight={setNewStageWeight}
        startDate={newStageStartDate}
        setStartDate={setNewStageStartDate}
        endDate={newStageEndDate}
        setEndDate={setNewStageEndDate}
        submitting={submittingStage}
        onSubmit={onCreateStage}
      />

      <ObraDeleteStageModal
        stageToDelete={stageToDelete}
        onClose={onCloseDeleteStageModal}
        deleting={deletingStage}
        onConfirm={onConfirmDeleteStage}
      />

      <ObraDeleteUpdateModal
        updateToDelete={updateToDelete}
        onClose={onCloseDeleteUpdateModal}
        deleting={deletingUpdate}
        onConfirm={onConfirmDeleteUpdate}
      />

      <ObraEditUpdateModal
        editingUpdate={editingUpdate}
        onClose={onCloseEditUpdateModal}
        title={editTitle}
        setTitle={setEditTitle}
        description={editDescription}
        setDescription={setEditDescription}
        stageId={editStageId}
        setStageId={setEditStageId}
        visibleToClient={editVisibleToClient}
        setVisibleToClient={setEditVisibleToClient}
        photos={editPhotos}
        saving={savingEdit}
        onFileUpload={onEditFileUpload}
        onRemovePhoto={onRemoveEditImage}
        onSubmit={onSaveEditUpdate}
        stages={stages}
      />

      <ObraRegenerateTokenModal
        isOpen={isRegenerateModalOpen}
        onClose={onCloseRegenerateModal}
        regenerating={regeneratingToken}
        onConfirm={onConfirmRegenerateToken}
        clientName={clientName}
      />
    </>
  );
}
