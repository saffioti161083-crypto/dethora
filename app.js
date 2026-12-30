const SUPABASE_URL = "https://yceheeoyccfffjjskrip.supabase.co";
const SUPABASE_KEY = "sb_publishable_IQ7zqFLWTPOel4S5FWQSgg_h0knTJIw";

const form = document.getElementById("searchForm");
const input = document.getElementById("searchInput");

const results = document.createElement("div");
results.id = "searchResults";
results.className = "search-results";
form.insertAdjacentElement("afterend", results);

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const query = input.value.trim();

  if (!query) {
    input.focus();
    return;
  }

  results.textContent = "Ricerca in corso...";

  try {
    const params = new URLSearchParams({
      select: "id,nome,cognome,data_nascita,data_decesso,comune,provincia,fonte_url",
      stato_verifica: "eq.approvato",
      order: "data_decesso.desc"
    });

    const parole = query.split(/\s+/).filter(Boolean);

    if (parole.length === 1) {
      params.set(
        "or",
        `(nome.ilike.*${parole[0]}*,cognome.ilike.*${parole[0]}*,comune.ilike.*${parole[0]}*)`
      );
    } else {
      params.set("nome", `ilike.*${parole[0]}*`);
      params.set("cognome", `ilike.*${parole.slice(1).join(" ")}*`);
    }

    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/necrologi?${params.toString()}`,
      {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`
        }
      }
    );

    if (!response.ok) {
      throw new Error("Errore nella comunicazione con il database.");
    }

    const records = await response.json();

    results.replaceChildren();

    if (records.length === 0) {
      results.textContent = "Nessun necrologio approvato trovato.";
      return;
    }

    const title = document.createElement("h2");
    title.textContent = "Risultati della ricerca";
    results.appendChild(title);

    records.forEach(person => {
      const card = document.createElement("article");
      card.className = "result-card";

      const name = document.createElement("h3");
      name.textContent = `${person.nome || ""} ${person.cognome || ""}`.trim();

      const details = document.createElement("p");
      details.textContent = [
        person.data_nascita ? `Nato/a: ${person.data_nascita}` : "",
        person.data_decesso ? `Deceduto/a: ${person.data_decesso}` : "",
        [person.comune, person.provincia].filter(Boolean).join(" (")
      ].filter(Boolean).join(" · ");

      card.append(name, details);

      if (person.fonte_url) {
        const link = document.createElement("a");
        link.href = person.fonte_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Consulta la fonte";
        card.appendChild(link);
      }

      results.appendChild(card);
    });

  } catch (error) {
    results.textContent = "Non è stato possibile completare la ricerca. Riprova più tardi.";
    console.error(error);
  }
});
