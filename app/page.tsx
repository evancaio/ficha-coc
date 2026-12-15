import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import HomeCampaignHub from "@/Call Of Rapture/HomeCampaignHub";

export const dynamic = 'force-dynamic';

export default async function Home() {
    let characters: any[] = [];

    if (isSupabaseConfigured) {
        try {
            const { data, error } = await supabase
                .from('Character')
                .select('*')
                .order('updatedAt', { ascending: false })
                .limit(50);

            if (!error && data && data.length > 0) {
                characters = data;
            } else {
                const { data: retryData } = await supabase
                    .from('character')
                    .select('*')
                    .order('updatedAt', { ascending: false })
                    .limit(50);

                if (retryData && retryData.length > 0) characters = retryData;
            }
        } catch (e) {
            console.error("Erro ao buscar fichas:", e);
        }
    }

    return <HomeCampaignHub serverCharacters={characters} />;
}
