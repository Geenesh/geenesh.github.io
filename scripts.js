// Contact form: send to Formspree in place so the visitor stays on the page.
// Without JS the form still posts normally.
const form = document.querySelector(".contact-form");

if (form) {
  const status = form.querySelector(".form-status");
  const button = form.querySelector("button[type=submit]");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    button.disabled = true;
    form.setAttribute("aria-busy", "true");
    status.dataset.state = "";
    status.textContent = "Sending…";

    try {
      const res = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = "Thanks, your message is on its way. I'll get back to you soon.";
    } catch {
      status.dataset.state = "error";
      status.textContent = "That didn't send. Please email me at geenesh99@gmail.com instead.";
    } finally {
      button.disabled = false;
      form.removeAttribute("aria-busy");
    }
  });
}

