const themeButton = document.querySelector("#theme-toggle");
const themeKey = "portfolio-theme";

const STATE = {
    theme: localStorage.getItem(themeKey) === "dark" ? "dark" : "light",
    projects: {
        status: "loading",
        repos: [],
    },
    form: {
        hasTriedSubmit: false,
    },
};
const renderTheme = () => {
    document.documentElement.dataset.theme = STATE.theme;
    themeButton.textContent = STATE.theme === "dark"
        ? "다크 모드 끄기"
        : "다크 모드 켜기";
};

themeButton.addEventListener("click", () => {
    STATE.theme = STATE.theme === "dark" ? "light" : "dark";
    localStorage.setItem(themeKey, STATE.theme);
    renderTheme();
});

renderTheme();
});

renderTheme();
const menuButton = document.querySelector("#menu-toggle");
const navLinks = document.querySelector("#nav-links");

menuButton.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("active");
    menuButton.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("active");
        menuButton.setAttribute("aria-expanded", "false");
    });
});
const pageHeader = document.querySelector("header");
const scrollTopButton = document.querySelector("#scroll-top");

const updateScrollUI = () => {
    const scrollY = window.scrollY;

    pageHeader.classList.toggle("is-scrolled", scrollY >= 60);
    scrollTopButton.hidden = scrollY < 300;
};

window.addEventListener("scroll", updateScrollUI);

scrollTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0 });
});

updateScrollUI();
const revealSections = document.querySelectorAll(
    "#about, #skills, #projects, #contact"
);

const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
        if (entry.intersectionRatio >= 0.2) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.2 });

revealSections.forEach((section) => {
    revealObserver.observe(section);
});
const contactForm = document.querySelector("#contact-form");
const contactFields = contactForm.querySelectorAll("input, textarea");
const formStatus = document.querySelector("#form-status");

const requiredMessages = {
    name: "이름을 입력해 주세요.",
    email: "이메일을 입력해 주세요.",
    message: "메시지를 입력해 주세요.",
};

contactForm.noValidate = true;

const validateField = (field) => {
    let error = "";

    if (field.value.trim() === "") {
        error = requiredMessages[field.id];
    } else if (field.type === "email" && field.validity.typeMismatch) {
        error = "이메일 형식을 확인해 주세요. 예: name@example.com";
    }

    const errorElement = document.querySelector(`#${field.id}-error`);
    errorElement.textContent = error;
    field.setAttribute("aria-invalid", String(error !== ""));

    return error === "";
};

contactFields.forEach((field) => {
    field.addEventListener("input", () => {
        formStatus.textContent = "";

        if (STATE.form.hasTriedSubmit) {
            validateField(field);
        }
    });
});

contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    STATE.form.hasTriedSubmit = true;
    formStatus.textContent = "";

    contactFields.forEach(validateField);

    const firstInvalid = contactForm.querySelector('[aria-invalid="true"]');

    if (firstInvalid) {
        firstInvalid.focus();
        return;
    }

    formStatus.textContent = "입력 확인이 완료되었습니다. 메시지 전송은 연결 전입니다.";
});
const githubUser = "pjy0802-source";
const githubApiUrl =
    `https://api.github.com/users/${githubUser}/repos?sort=updated&per_page=100`;

const projectStatus = document.querySelector("#project-status");
const projectRetry = document.querySelector("#project-retry");
const projectList = document.querySelector("#project-list");

const projectMessages = {
    loading: "프로젝트를 불러오는 중…",
    success: "",
    empty: "표시할 프로젝트가 없습니다.",
    error: "프로젝트를 불러올 수 없습니다.",
};

const createProjectCard = (repo) => {
    const { name, description, language, stargazers_count: stars } = repo;

    const card = document.createElement("article");
    card.classList.add("project-card");
    card.innerHTML = `
    <h3><a></a></h3>
    <p class="project-description"></p>
    <p class="project-details"></p>
  `;

    const link = card.querySelector("a");
    link.textContent = name;
    link.href = `https://github.com/${githubUser}/${encodeURIComponent(name)}`;

    card.querySelector(".project-description").textContent =
        description || "저장소 설명이 없습니다.";
    card.querySelector(".project-details").textContent =
        `${language || "언어 미지정"} · 별 ${stars}개`;

    return card;
};

const renderProjects = () => {
    const { status, repos } = STATE.projects;

    projectStatus.textContent = projectMessages[status];
    projectRetry.hidden = status !== "error";
    projectList.replaceChildren(...repos.map(createProjectCard));
};

const setProjectState = (status, repos = []) => {
    STATE.projects = { status, repos };
    renderProjects();
};

const loadProjects = async () => {
    setProjectState("loading");

    try {
        const response = await fetch(githubApiUrl);

        if (!response.ok) {
            throw new Error(`GitHub API 응답 오류 (${response.status})`);
        }

        const allRepos = await response.json();
        const repos = allRepos.filter(({ fork }) => !fork);

        if (repos.length === 0) {
            setProjectState("empty");
        } else {
            setProjectState("success", repos);
        }
    } catch (error) {
        setProjectState("error");
        console.error(error);
    }
};

projectRetry.addEventListener("click", loadProjects);
loadProjects();