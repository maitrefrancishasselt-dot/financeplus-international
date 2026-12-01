
document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");
    const message = document.getElementById("authMessage");

    function showMessage(text, isError = false) {
        message.textContent = text;
        message.style.color = isError ? "#dc2626" : "#15803d";
    }

    // INSCRIPTION
    signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("signupEmail").value.trim();
        const password = document.getElementById("signupPassword").value;

        if (password.length < 8) {
            showMessage("Le mot de passe doit contenir au moins 8 caractères.", true);
            return;
        }

        const { data, error } = await supabaseClient.auth.signUp({
            email,
            password,
            options: {
                data: { full_name: fullName },
                emailRedirectTo: "https://financeplusinternational.netlify.app/login.html"
            }
        });

        if (error) {
            showMessage(error.message, true);
            return;
        }

        if (data.session) {
            window.location.href = "dashboard.html";
        } else {
            showMessage("Inscription réussie. Consultez votre boîte e-mail pour confirmer votre adresse.");
            signupForm.reset();
        }
    });

    // CONNEXION
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            showMessage(error.message, true);
            return;
        }

        if (data.session) {
            window.location.href = "dashboard.html";
        }
    });
});
