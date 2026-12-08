import { supabase } from "@/integrations/supabase/client";
export async function analyze(payload) {
    const { data, error } = await supabase.functions.invoke("analyze", { body: payload });
    if (error)
        throw error;
    return data;
}
