import { redirect } from "next/navigation";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { ENABLE_PULP_MODE, CampaignSetting } from "@/types/character";
import CharacterRouter from "@/Call Of Rapture/CharacterRouter";

export const dynamic = 'force-dynamic';

export default async function CharacterPage({
    params,
    searchParams
}: {
    params: Promise<{ id: string }>;
    searchParams?: Promise<{ mode?: string; campaign?: string }>;
}) {
    const { id } = await params;
    const resolvedSearchParams = searchParams ? await searchParams : undefined;
    const campaign: CampaignSetting | undefined =
        resolvedSearchParams?.campaign === 'rapture'
            ? 'rapture'
            : resolvedSearchParams?.campaign === 'soviet'
                ? 'soviet'
                : undefined;

    const mode = ENABLE_PULP_MODE && resolvedSearchParams?.mode === 'pulp' ? 'pulp' : 'classic';

    if (id === "new") {
        return (
            <CharacterRouter
                isNew
                initialMode={mode}
                initialCampaign={campaign || 'soviet'}
            />
        );
    }

    // Se for ID salvo no localStorage ou se o Supabase não estiver configurado, carrega no cliente
    if (id.startsWith("char_") || !isSupabaseConfigured) {
        return <CharacterRouter characterId={id} initialCampaign={campaign} />;
    }

    // Carregar ficha existente do Supabase
    let character = null;

    try {
        const { data, error } = await supabase
            .from('Character')
            .select('*')
            .eq('id', id)
            .single();

        if (!error && data) {
            character = data;
        } else {
            const { data: retryData } = await supabase
                .from('character')
                .select('*')
                .eq('id', id)
                .single();
            character = retryData;
        }
    } catch (e) {
        console.error("Erro ao carregar ficha:", e);
    }

    if (!character) {
        redirect("/");
    }

    return (
        <CharacterRouter
            initialData={character.data as any}
            characterId={String(character.id)}
            initialCampaign={(character.data as any)?.campaign || campaign}
        />
    );
}
