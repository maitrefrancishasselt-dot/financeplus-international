
document.addEventListener("DOMContentLoaded", async () => {
    const message = document.getElementById("dashboardMessage");
    const applicationList = document.getElementById("applicationList");

    const { data: { session }, error: sessionError } =
        await supabaseClient.auth.getSession();

    if (sessionError || !session) {
        window.location.href = "login.html";
        return;
    }

    const user = session.user;

    document.getElementById("clientEmail").textContent = user.email;

    const { data: profile } = await supabaseClient
        .from("profiles")
        .select("full_name, phone")
        .eq("id", user.id)
        .maybeSingle();

    document.getElementById("clientName").textContent =
        profile?.full_name || "Client";

    async function loadApplications() {
        const { data, error } = await supabaseClient
            .from("financing_applications")
            .select("id, requested_amount, duration_months, purpose, status, created_at")
            .order("created_at", { ascending: false });

        if (error) {
            applicationList.textContent = "Impossible de charger les demandes.";
            return;
        }

        applicationList.innerHTML = "";

        if (!data.length) {
            applicationList.textContent = "Vous n'avez pas encore de demande de financement.";
            return;
        }

        data.forEach((application) => {
            const card = document.createElement("article");
            card.className = "application-card";

            const title = document.createElement("h3");
            title.textContent =
                Number(application.requested_amount).toLocaleString("fr-FR") + " €";

            const details = document.createElement("p");
            details.textContent =
                `${application.duration_months} mois — ${application.purpose}`;

            const status = document.createElement("p");
            const labels = {
                pending: "Demande reçue",
                under_review: "En cours d'étude",
                approved: "Approuvée",
                rejected: "Refusée"
            };
            status.textContent = "Statut : " + (labels[application.status] || application.status);

            card.append(title, details, status);
            applicationList.appendChild(card);
        });
    }

    await loadApplications();

    document.getElementById("applicationForm").addEventListener("submit", async (event) => {
        event.preventDefault();
        message.textContent = "Envoi en cours...";

        const amount = Number(document.getElementById("amount").value);
        const duration = Number(document.getElementById("duration").value);
        const purpose = document.getElementById("purpose").value.trim();
        const incomeValue = document.getElementById("income").value;
        const income = incomeValue === "" ? null : Number(incomeValue);

        if (!Number.isFinite(amount) || amount < 2000 || amount > 800000 ||
            !Number.isInteger(duration) || duration < 12 || duration > 240 ||
            !purpose || (income !== null && (!Number.isFinite(income) || income < 0))) {
            message.textContent = "Vérifiez les informations saisies.";
            return;
        }

        const { error } = await supabaseClient
            .from("financing_applications")
            .insert({
                user_id: user.id,
                requested_amount: amount,
                duration_months: duration,
                purpose,
                monthly_income: income
            });

        if (error) {
            message.textContent = "Erreur : " + error.message;
            return;
        }

        message.textContent = "Votre demande a bien été enregistrée.";
        event.target.reset();
        await loadApplications();
    });

    document.getElementById("logoutButton").addEventListener("click", async () => {
        await supabaseClient.auth.signOut();
        window.location.href = "login.html";
    });
});
