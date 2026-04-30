import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { cep } = await req.json();
    
    if (!cep) {
      return new Response(
        JSON.stringify({ error: "CEP é obrigatório" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const cleanCEP = cep.replace(/\D/g, "");
    
    if (cleanCEP.length !== 8) {
      return new Response(
        JSON.stringify({ error: "CEP inválido" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Buscando CEP:", cleanCEP);
    
    const response = await fetch(`https://brasilapi.com.br/api/cep/v2/${cleanCEP}`, {
      headers: {
        "Accept": "application/json",
        "User-Agent": "Mozilla/5.0 (compatible; CEPLookup/1.0)",
      },
    });

    if (!response.ok) {
      console.log("BrasilAPI retornou status:", response.status);
      return new Response(
        JSON.stringify({ error: "CEP não encontrado" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    
    if (data.errors) {
      console.log("CEP não encontrado");
      return new Response(
        JSON.stringify({ error: "CEP não encontrado" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Convert BrasilAPI format to ViaCEP format for compatibility
    const result = {
      cep: data.cep,
      logradouro: data.street || "",
      complemento: "",
      bairro: data.neighborhood || "",
      localidade: data.city || "",
      uf: data.state || "",
    };

    console.log("CEP encontrado:", result.localidade, "-", result.uf);
    
    return new Response(
      JSON.stringify(result),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Erro ao buscar CEP:", error);
    return new Response(
      JSON.stringify({ error: "Erro ao buscar CEP" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
