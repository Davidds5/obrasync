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
    <div className="bg-white mb-6 sm:mb-8 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-7 shadow-sm border border-zinc-200/90">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1.5 min-w-0">
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-zinc-500 block">
            Resumo da Obra
          </span>
          <h2 className="font-serif-editorial text-lg sm:text-2xl font-bold text-zinc-900 leading-tight">
            {project.name}
          </h2>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-600 pt-1">
            <span>
              Cliente: <strong className="text-zinc-900">{project.clientName || "Não informado"}</strong>
            </span>
            <span className="text-zinc-300">•</span>
            <span>
              Início:{" "}
              <strong className="text-zinc-800">
                {project.startDateExpected
                  ? new Date(project.startDateExpected).toLocaleDateString("pt-BR")
                  : "A definir"}
              </strong>
            </span>
            <span className="text-zinc-300">•</span>
            <span>
              Término:{" "}
              <strong className="text-zinc-800">
                {project.endDateExpected
                  ? new Date(project.endDateExpected).toLocaleDateString("pt-BR")
                  : "A definir"}
              </strong>
            </span>
          </div>
        </div>

        <div className="w-full md:w-80 shrink-0 pt-3 md:pt-0 border-t md:border-0 border-zinc-100">
          <div className="flex justify-between text-xs mb-1.5 font-bold text-zinc-900">
            <span>Progresso Ponderado Real</span>
            <span className="text-zinc-900 font-mono text-sm">{project.progress?.percentage || 0}%</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-100 border border-zinc-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#18181B] to-zinc-600 progress-animated"
              style={{ width: `${project.progress?.percentage || 0}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-zinc-500 text-right font-medium">
            {project.progress?.completedStages || 0} de {project.progress?.totalStages || 0} fases concluídas
          </p>
        </div>
      </div>
    </div>
  );
}
