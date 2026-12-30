import { StoreLayout } from "@/components/store/StoreLayout";
import { EmptyState } from "@/components/store/EmptyState";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <StoreLayout>
      <EmptyState
        icon={SearchX}
        title="Página não encontrada"
        text="Esse endereço não existe ou foi movido."
        actionLabel="Voltar para a loja"
        actionTo="/"
      />
    </StoreLayout>
  );
}
