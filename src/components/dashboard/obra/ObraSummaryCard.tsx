"use client";

interface ObraSummaryCardProps {
  project: {
    name: string;
    clientName?: string | null;
    startDateExpected?: string | Date | null;
    endDateExpected?: string | Date | null;
    progress?: {
      percentage: number;
      completedStages?: number;
      totalStages?: number;
    };
  };
}

export function ObraSummaryCard({ project }: ObraSummaryCardProps) {
  return (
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
  );
}
