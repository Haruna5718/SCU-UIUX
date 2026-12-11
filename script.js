const form = document.querySelector("#contact-form");
const nameInput = document.querySelector("#contact-name");
const emailInput = document.querySelector("#contact-email");
const typeSelect = document.querySelector("#contact-type");
const typeGuide = document.querySelector("#contact-type-guide");
const messageInput = document.querySelector("#contact-message");
const messageCount = document.querySelector("#message-count");
const codeHelpCheckbox = document.querySelector("#contact-code-help");
const codeFields = document.querySelector("#contact-code-fields");
const codeInput = document.querySelector("#contact-code");
const codeCount = document.querySelector("#contact-code-count");
const statusMessage = document.querySelector("#contact-status");
const submitButton = document.querySelector("#contact-submit");
const tabButtons = [...document.querySelectorAll("[role='tab']")];
const tabPanels = [...document.querySelectorAll("[role='tabpanel']")];
const navToggle = document.querySelector("#nav-toggle");
const navList = document.querySelector("#primary-nav-list");
const navLinks = [...navList.querySelectorAll("a[href^='#']")];
const navSections = navLinks.map((link) => document.querySelector(link.hash)).filter(Boolean);
const mobileMenu = window.matchMedia("(max-width: 768px)");
const featureFilters = [...document.querySelectorAll("[data-feature-filter]")];
const featureItems = [...document.querySelectorAll("#feature-list [data-feature-category]")];
const featureResultCount = document.querySelector("#feature-result-count");
const featureEmpty = document.querySelector("#feature-empty");
let isSubmitting = false;

const plannerForm = document.querySelector("#planner-form");
const plannerName = document.querySelector("#planner-name");
const plannerPurpose = document.querySelector("#planner-purpose");
const plannerFocus = document.querySelector("#planner-focus");
const plannerStatus = document.querySelector("#planner-status");
const plannerDraftStatus = document.querySelector("#planner-draft-status");
const plannerStartStep = document.querySelector("#planner-start-step");
const plannerInputStep = document.querySelector("#planner-input-step");
const plannerConfirmStep = document.querySelector("#planner-confirm-step");
const plannerCompleteStep = document.querySelector("#planner-complete-step");
const plannerChecklistStep = document.querySelector("#planner-checklist-step");
const plannerSteps = [...document.querySelectorAll("[data-planner-step]")];
const plannerSummary = {
    name: document.querySelector("#planner-confirm-name"),
    purpose: document.querySelector("#planner-confirm-purpose"),
    focus: document.querySelector("#planner-confirm-focus")
};
const plannerResult = {
    message: document.querySelector("#planner-complete-message"),
    page: document.querySelector("#planner-result-page"),
    components: document.querySelector("#planner-result-components")
};
const checklistItems = [...document.querySelectorAll("[name='implementation-task']")];
const checklistProgress = document.querySelector("#checklist-progress");
const checklistProgressText = document.querySelector("#checklist-progress-text");
const checklistStatus = document.querySelector("#checklist-status");
const checklistCompleteButton = document.querySelector("#checklist-complete");
const checklistWork = document.querySelector("#checklist-work");
const checklistSuccess = document.querySelector("#checklist-success");
const savedProjectFilter = document.querySelector("#saved-project-filter");
const savedProjectCount = document.querySelector("#saved-project-count");
const savedProjectList = document.querySelector("#saved-project-list");
const savedProjectEmpty = document.querySelector("#saved-project-empty");
const plannerDraftKey = "pywebwinui3-planner-draft-v1";
const savedProjectsKey = "pywebwinui3-project-results-v1";
let plannerCurrentStep = 1;
let isSavingProject = false;

const typeGuides = {
    usage: "사용 중인 Python 버전과 진행한 단계를 함께 적어 주세요.",
    bug: "오류가 발생한 상황과 표시된 메시지를 함께 적어 주세요.",
    feature: "만들고 싶은 화면이나 필요한 동작을 구체적으로 적어 주세요."
};

const purposeRecommendations = {
    dashboard: { page: "Dashboard.xaml", components: "Vertical, Box, Text, Progressbar" },
    settings: { page: "Settings.xaml", components: "Vertical, Input, Select, Switch" },
    automation: { page: "Workspace.xaml", components: "Vertical, Button, Text, Progressbar" }
};

const focusRecommendations = {
    status: "Text, Progressbar, notice()",
    input: "Input, Select, Switch",
    action: "Button, Text, notice()"
};

function setMenuOpen(isOpen) {
    navList.classList.toggle("is-open", mobileMenu.matches && isOpen);
    navToggle.textContent = isOpen ? "메뉴 닫기" : "메뉴 열기";
    navToggle.setAttribute("aria-expanded", String(mobileMenu.matches && isOpen));
}

function setCurrentNav(sectionId) {
    navLinks.forEach((link) => {
        if (link.hash === `#${sectionId}`) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

function updateCurrentNav(restorePosition = false) {
    const currentSection = navSections.find((section) => `#${section.id}` === window.location.hash) || navSections[0];
    setCurrentNav(currentSection.id);
    if (restorePosition && window.location.hash) {
        currentSection.scrollIntoView({ behavior: "instant" });
    }
}

function updateCurrentNavFromScroll() {
    const scrollPosition = window.scrollY + window.innerHeight * 0.3;
    let currentSection = navSections[0];

    navSections.forEach((section) => {
        if (section.getBoundingClientRect().top + window.scrollY <= scrollPosition) {
            currentSection = section;
        }
    });

    setCurrentNav(currentSection.id);
}

function restoreCurrentNav() {
    requestAnimationFrame(() => updateCurrentNav(true));
}

function filterFeatures(selectedFilter) {
    const selectedButton = featureFilters.find((button) => button.dataset.featureFilter === selectedFilter);
    const filterLabel = selectedButton?.textContent.trim() || "선택한";

    featureFilters.forEach((button) => {
        const isSelected = button === selectedButton;
        button.classList.toggle("is-active", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
    });

    const visibleItems = featureItems.filter((item) => {
        const isVisible = selectedFilter === "all" || item.dataset.featureCategory === selectedFilter;
        item.hidden = !isVisible;
        return isVisible;
    });

    featureResultCount.textContent = `${visibleItems.length}개 기능을 표시하고 있습니다.`;
    if (featureItems.length === 0) {
        featureEmpty.textContent = "등록된 기능이 아직 없습니다.";
        featureEmpty.hidden = false;
    } else if (visibleItems.length === 0) {
        featureEmpty.textContent = `${filterLabel} 조건에 맞는 기능이 없습니다. 다른 필터를 선택해 주세요.`;
        featureEmpty.hidden = false;
    } else {
        featureEmpty.hidden = true;
    }
}

function setFormState(message = "", type = "") {
    const prefix = { pending: "처리 중: ", success: "완료: ", error: "오류: " }[type] || "";
    statusMessage.textContent = message ? `${prefix}${message}` : "";
    statusMessage.className = `form-status${type ? ` is-${type}` : ""}`;
    submitButton.textContent = type === "pending" ? "전송 중..." : type === "success" ? "전송 완료" : type === "error" ? "입력 다시 확인" : "문의 보내기";
    submitButton.disabled = type === "pending" || type === "success";
}

function selectTab(selectedButton) {
    const selectedTab = selectedButton.dataset.tab;

    tabButtons.forEach((button) => {
        const isSelected = button === selectedButton;
        button.classList.toggle("is-active", isSelected);
        button.setAttribute("aria-selected", String(isSelected));
        button.tabIndex = isSelected ? 0 : -1;
    });

    tabPanels.forEach((panel) => {
        panel.hidden = panel.dataset.panel !== selectedTab;
    });
}

function updateMessageCount() {
    const length = messageInput.value.trim().length;
    const isReady = length >= 10;

    messageCount.textContent = isReady ? `${length}자 입력 · 전송할 수 있습니다.` : `${length}자 입력 · 최소 10자`;
    messageCount.classList.toggle("is-ready", isReady);
}

function updateCodeCount() {
    const length = codeInput.value.trim().length;
    const isReady = length >= 10;

    codeCount.textContent = isReady ? `${length}자 입력 · 검토할 수 있습니다.` : `${length}자 입력 · 최소 10자`;
    codeCount.classList.toggle("is-ready", isReady);
}

function toggleCodeFields() {
    const isVisible = codeHelpCheckbox.checked;

    codeFields.hidden = !isVisible;
    codeInput.disabled = !isVisible;
    codeInput.required = isVisible;
    codeHelpCheckbox.setAttribute("aria-expanded", String(isVisible));
    if (!isVisible) {
        codeInput.removeAttribute("aria-invalid");
    }
    if (!isSubmitting) {
        setFormState();
    }
}

function updateTypeGuide() {
    const guide = typeGuides[typeSelect.value];

    typeGuide.textContent = guide || "유형을 선택하면 작성 안내가 표시됩니다.";
    typeGuide.classList.toggle("is-selected", Boolean(guide));
    if (!isSubmitting) {
        setFormState();
    }
}

function validateContact() {
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const type = typeSelect.value;
    const message = messageInput.value.trim();
    const code = codeInput.value.trim();

    if (!name || !email || !type || !message) {
        return { message: "이름, 이메일, 문의 유형, 문의 내용을 모두 입력해 주세요.", field: !name ? nameInput : !email ? emailInput : !type ? typeSelect : messageInput };
    }

    if (!emailInput.validity.valid) {
        return { message: "올바른 이메일 주소를 입력해 주세요.", field: emailInput };
    }

    if (message.length < 10) {
        return { message: "문의 내용은 10자 이상 입력해 주세요.", field: messageInput };
    }

    if (codeHelpCheckbox.checked && code.length < 10) {
        return { message: "검토할 코드나 오류 메시지를 10자 이상 입력해 주세요.", field: codeInput };
    }

    return { message: `${name}님의 문의를 전송했습니다.`, values: { name, email, type, message, code: codeHelpCheckbox.checked ? code : "" } };
}

async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) {
        return;
    }

    form.querySelectorAll("[aria-invalid='true']").forEach((field) => field.removeAttribute("aria-invalid"));
    const result = validateContact();

    if (result.field) {
        result.field.setAttribute("aria-invalid", "true");
        setFormState(result.message, "error");
        result.field.focus();
        return;
    }

    isSubmitting = true;
    setFormState("문의 내용을 저장하고 있습니다.", "pending");

    try {
        await new Promise((resolve) => setTimeout(resolve, 600));
        localStorage.setItem("pywebwinui3-contact", JSON.stringify({ ...result.values, submittedAt: new Date().toISOString() }));
        setFormState(result.message, "success");
    } catch {
        setFormState("문의 저장에 실패했습니다. 입력 내용은 유지되니 브라우저 저장 설정을 확인하고 다시 시도해 주세요.", "error");
    } finally {
        isSubmitting = false;
    }
}

form.addEventListener("submit", handleSubmit);
form.addEventListener("input", (event) => {
    updateMessageCount();
    updateCodeCount();
    event.target.removeAttribute("aria-invalid");
    if (!isSubmitting) {
        setFormState();
    }
});
typeSelect.addEventListener("change", updateTypeGuide);
codeHelpCheckbox.addEventListener("change", toggleCodeFields);

function setPlannerStatus(message = "") {
    plannerStatus.textContent = message ? `오류: ${message}` : "";
    plannerStatus.className = `form-status${message ? " is-error" : ""}`;
}

function persistPlannerDraft() {
    const draft = {
        step: plannerCurrentStep,
        name: plannerName.value,
        purpose: plannerPurpose.value,
        focus: plannerFocus.value,
        checklist: checklistItems.map((item) => item.checked),
        invalidFields: [...plannerForm.querySelectorAll("[aria-invalid='true']")].map((field) => field.id),
        plannerStatus: { text: plannerStatus.textContent, className: plannerStatus.className },
        checklistStatus: { text: checklistStatus.textContent, className: checklistStatus.className }
    };

    try {
        sessionStorage.setItem(plannerDraftKey, JSON.stringify(draft));
        plannerDraftStatus.textContent = "임시 저장됨 · 새로고침하면 이 단계부터 이어서 작성할 수 있습니다.";
        plannerDraftStatus.className = "form-status is-success";
        return true;
    } catch {
        plannerDraftStatus.textContent = "브라우저 임시 저장에 실패했습니다. 새로고침 뒤 작성 내용이 복구되지 않을 수 있습니다.";
        plannerDraftStatus.className = "form-status is-error";
        return false;
    }
}

function clearPlannerDraft() {
    try {
        sessionStorage.removeItem(plannerDraftKey);
        plannerDraftStatus.textContent = "임시 작성 내용을 초기화했습니다.";
        plannerDraftStatus.className = "form-status is-success";
        return true;
    } catch {
        plannerDraftStatus.textContent = "임시 작성 내용을 지우지 못했습니다. 브라우저 저장 설정을 확인해 주세요.";
        plannerDraftStatus.className = "form-status is-error";
        return false;
    }
}

function clearPlannerErrors() {
    plannerForm.querySelectorAll("[aria-invalid='true']").forEach((field) => field.removeAttribute("aria-invalid"));
    setPlannerStatus();
}

function showPlannerStep(step) {
    const panels = { 1: plannerStartStep, 2: plannerInputStep, 3: plannerConfirmStep, 4: plannerCompleteStep, 5: plannerChecklistStep };
    plannerCurrentStep = step;

    plannerStartStep.hidden = step !== 1;
    plannerForm.hidden = step !== 2 && step !== 3;
    plannerInputStep.hidden = step !== 2;
    plannerConfirmStep.hidden = step !== 3;
    plannerCompleteStep.hidden = step !== 4;
    plannerChecklistStep.hidden = step !== 5;

    plannerSteps.forEach((item) => {
        const itemStep = Number(item.dataset.plannerStep);
        const isActive = itemStep === step;

        item.classList.toggle("is-active", isActive);
        item.classList.toggle("is-complete", itemStep < step);
        if (isActive) {
            item.setAttribute("aria-current", "step");
        } else {
            item.removeAttribute("aria-current");
        }
    });

    (step === 2 ? plannerName : panels[step].querySelector("[data-planner-heading]")).focus();
}

function getPlannerValues() {
    return {
        name: plannerName.value.trim(),
        purpose: plannerPurpose.value,
        purposeLabel: plannerPurpose.options[plannerPurpose.selectedIndex].textContent,
        focus: plannerFocus.value,
        focusLabel: plannerFocus.options[plannerFocus.selectedIndex].textContent
    };
}

function validatePlanner() {
    const values = getPlannerValues();

    if (!values.name || !values.purpose || !values.focus) {
        const field = !values.name ? plannerName : !values.purpose ? plannerPurpose : plannerFocus;
        return { message: "프로젝트 이름과 목적, 필요한 기능을 모두 입력해 주세요.", field, values };
    }

    return { values };
}

function updatePlannerSummary(values) {
    plannerSummary.name.textContent = values.name;
    plannerSummary.purpose.textContent = values.purposeLabel;
    plannerSummary.focus.textContent = values.focusLabel;
}

function updatePlannerRecommendation(values) {
    const purpose = purposeRecommendations[values.purpose];
    plannerResult.message.textContent = `${values.name}의 시작 구성을 만들었습니다.`;
    plannerResult.page.textContent = purpose.page;
    plannerResult.components.textContent = `${purpose.components}, ${focusRecommendations[values.focus]}`;
}

function handlePlannerConfirm() {
    clearPlannerErrors();
    const result = validatePlanner();

    if (result.field) {
        result.field.setAttribute("aria-invalid", "true");
        setPlannerStatus(result.message);
        result.field.focus();
        persistPlannerDraft();
        return;
    }

    updatePlannerSummary(result.values);
    setPlannerStatus();
    showPlannerStep(3);
    persistPlannerDraft();
}

function handlePlannerSubmit(event) {
    event.preventDefault();
    clearPlannerErrors();
    const result = validatePlanner();

    if (result.field) {
        result.field.setAttribute("aria-invalid", "true");
        showPlannerStep(2);
        setPlannerStatus(result.message);
        result.field.focus();
        persistPlannerDraft();
        return;
    }

    updatePlannerRecommendation(result.values);
    showPlannerStep(4);
    persistPlannerDraft();
}

function setChecklistStatus(message, type = "") {
    const prefix = type === "error" ? "오류: " : type === "success" ? "완료: " : "";
    checklistStatus.textContent = message ? `${prefix}${message}` : "";
    checklistStatus.className = `form-status${type ? ` is-${type}` : ""}`;
}

function updateChecklist() {
    const completed = checklistItems.filter((item) => item.checked).length;
    const remaining = checklistItems.length - completed;

    checklistProgress.value = completed;
    checklistProgressText.textContent = `${completed}/${checklistItems.length} 완료`;
    checklistCompleteButton.disabled = remaining > 0 || isSavingProject;

    if (completed === 0) {
        setChecklistStatus("완료한 준비 항목을 하나씩 선택해 주세요.");
    } else if (remaining > 0) {
        setChecklistStatus(`${remaining}개 항목이 남았습니다.`);
    } else {
        setChecklistStatus("모든 준비를 확인했습니다. 준비 완료를 선택해 주세요.", "success");
    }
}

function openChecklist() {
    const values = getPlannerValues();
    const page = purposeRecommendations[values.purpose].page;

    document.querySelector("#checklist-project-name").textContent = values.name;
    document.querySelector("#checklist-page-task").textContent = `${page} 파일 만들기`;
    document.querySelector("#checklist-register-task").textContent = `addPage(\"${page}\")로 페이지 등록하기`;
    updateChecklist();
    showPlannerStep(5);
    persistPlannerDraft();
}

function getSavedProjects() {
    const stored = localStorage.getItem(savedProjectsKey);
    if (!stored) {
        return [];
    }

    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
}

function renderSavedProjects() {
    savedProjectList.replaceChildren();

    try {
        const allProjects = getSavedProjects();
        const filter = savedProjectFilter.value;
        const projects = allProjects.filter((project) => filter === "all" || project.purpose === filter);

        savedProjectCount.textContent = `${projects.length}개 추천 결과를 표시하고 있습니다.`;
        savedProjectEmpty.hidden = projects.length > 0;
        if (allProjects.length === 0) {
            savedProjectEmpty.textContent = "저장한 추천 결과가 아직 없습니다. 프로젝트 구성을 완료하면 여기에 표시됩니다.";
        } else if (projects.length === 0) {
            savedProjectEmpty.textContent = "선택한 목적의 추천 결과가 없습니다. 다른 목적을 선택해 주세요.";
        }

        projects.forEach((project) => {
            const item = document.createElement("li");
            const title = document.createElement("h4");
            const details = document.createElement("p");
            const page = document.createElement("p");
            title.textContent = project.name;
            details.textContent = `${project.purposeLabel} · ${project.focusLabel}`;
            page.textContent = `추천 페이지: ${project.page} · 컴포넌트: ${project.components}`;
            item.append(title, details, page);
            savedProjectList.append(item);
        });
    } catch {
        savedProjectCount.textContent = "저장 결과를 확인할 수 없습니다.";
        savedProjectEmpty.textContent = "브라우저 저장 데이터에 문제가 있습니다. 저장 공간을 확인한 뒤 새로고침해 주세요.";
        savedProjectEmpty.hidden = false;
    }
}

function saveCompletedProject(values) {
    const purpose = purposeRecommendations[values.purpose];
    const project = {
        name: values.name,
        purpose: values.purpose,
        purposeLabel: values.purposeLabel,
        focusLabel: values.focusLabel,
        page: purpose.page,
        components: `${purpose.components}, ${focusRecommendations[values.focus]}`,
        savedAt: new Date().toISOString()
    };

    try {
        const projects = getSavedProjects();
        localStorage.setItem(savedProjectsKey, JSON.stringify([project, ...projects]));
        return true;
    } catch {
        return false;
    }
}

function completeChecklist() {
    if (isSavingProject) {
        return;
    }
    if (checklistItems.some((item) => !item.checked)) {
        setChecklistStatus("남은 준비 항목을 모두 선택해 주세요.", "error");
        persistPlannerDraft();
        return;
    }

    isSavingProject = true;
    checklistCompleteButton.disabled = true;
    checklistCompleteButton.textContent = "저장 중…";
    setChecklistStatus("추천 결과를 저장하고 있습니다.", "pending");
    persistPlannerDraft();

    window.setTimeout(() => {
        const values = getPlannerValues();
        if (!saveCompletedProject(values)) {
            isSavingProject = false;
            checklistCompleteButton.textContent = "준비 완료";
            updateChecklist();
            setChecklistStatus("저장에 실패했습니다. 입력과 체크 상태는 유지되니 브라우저 저장 공간을 확인하고 다시 시도해 주세요.", "error");
            persistPlannerDraft();
            return;
        }

        const draftCleared = clearPlannerDraft();
        isSavingProject = false;
        checklistCompleteButton.textContent = "준비 완료";
        checklistWork.hidden = true;
        checklistSuccess.hidden = false;
        document.querySelector("#checklist-success-message").textContent = `${values.name}의 추천 결과를 저장했습니다.`;
        setChecklistStatus(draftCleared ? "저장 완료: 추천 결과를 목록에 추가했습니다." : "저장 완료: 임시 작성 내용을 지우지 못했습니다. 새로 시작하면 다시 초기화됩니다.", draftCleared ? "success" : "error");
        savedProjectFilter.value = values.purpose;
        renderSavedProjects();
    }, 250);
}

function resetChecklist() {
    checklistItems.forEach((item) => {
        item.checked = false;
    });
    checklistWork.hidden = false;
    checklistSuccess.hidden = true;
    updateChecklist();
}

function restartPlanner() {
    const draftCleared = clearPlannerDraft();
    plannerForm.reset();
    clearPlannerErrors();
    resetChecklist();
    Object.values(plannerSummary).forEach((field) => {
        field.textContent = "-";
    });
    Object.values(plannerResult).forEach((field) => {
        field.textContent = "";
    });
    showPlannerStep(1);
    if (!draftCleared) {
        setPlannerStatus("임시 작성 내용을 초기화하지 못했습니다. 브라우저 저장 설정을 확인해 주세요.");
    }
}

function restorePlannerDraft() {
    let draft;
    try {
        draft = JSON.parse(sessionStorage.getItem(plannerDraftKey) || "null");
    } catch {
        clearPlannerDraft();
        return;
    }
    if (!draft || typeof draft !== "object") {
        return;
    }

    plannerName.value = typeof draft.name === "string" ? draft.name : "";
    plannerPurpose.value = purposeRecommendations[draft.purpose] ? draft.purpose : "";
    plannerFocus.value = focusRecommendations[draft.focus] ? draft.focus : "";
    if (Array.isArray(draft.checklist)) {
        checklistItems.forEach((item, index) => {
            item.checked = draft.checklist[index] === true;
        });
    }

    const hasValidValues = plannerName.value.trim() && plannerPurpose.value && plannerFocus.value;
    let step = Number.isInteger(draft.step) && draft.step >= 1 && draft.step <= 5 ? draft.step : 1;
    if (step >= 3 && !hasValidValues) {
        step = 2;
    }
    if (hasValidValues) {
        const values = getPlannerValues();
        updatePlannerSummary(values);
        if (step >= 4) {
            updatePlannerRecommendation(values);
        }
        if (step >= 5) {
            const page = purposeRecommendations[values.purpose].page;
            document.querySelector("#checklist-project-name").textContent = values.name;
            document.querySelector("#checklist-page-task").textContent = `${page} 파일 만들기`;
            document.querySelector("#checklist-register-task").textContent = `addPage(\"${page}\")로 페이지 등록하기`;
        }
    }

    updateChecklist();
    showPlannerStep(step);
    plannerDraftStatus.textContent = "새로고침 뒤 작성 상태를 복구했습니다.";
    plannerDraftStatus.className = "form-status is-success";
    (draft.invalidFields || []).forEach((id) => {
        const field = document.getElementById(id);
        if (field && plannerForm.contains(field)) {
            field.setAttribute("aria-invalid", "true");
        }
    });
    if (draft.plannerStatus && typeof draft.plannerStatus.text === "string") {
        plannerStatus.textContent = draft.plannerStatus.text;
        plannerStatus.className = draft.plannerStatus.className || "form-status";
    }
    if (draft.checklistStatus && typeof draft.checklistStatus.text === "string") {
        checklistStatus.textContent = draft.checklistStatus.text;
        checklistStatus.className = draft.checklistStatus.className || "form-status";
    }
}

document.querySelector("#planner-start").addEventListener("click", () => {
    showPlannerStep(2);
    persistPlannerDraft();
});
document.querySelector("#planner-to-start").addEventListener("click", () => {
    clearPlannerErrors();
    showPlannerStep(1);
    persistPlannerDraft();
});
document.querySelector("#planner-to-confirm").addEventListener("click", handlePlannerConfirm);
document.querySelector("#planner-edit").addEventListener("click", () => {
    clearPlannerErrors();
    showPlannerStep(2);
    persistPlannerDraft();
});
document.querySelector("#planner-open-checklist").addEventListener("click", openChecklist);
document.querySelector("#checklist-back").addEventListener("click", () => {
    showPlannerStep(4);
    persistPlannerDraft();
});
document.querySelector("#checklist-complete").addEventListener("click", completeChecklist);
document.querySelector("#planner-restart").addEventListener("click", restartPlanner);
document.querySelector("#planner-restart-from-checklist").addEventListener("click", restartPlanner);
checklistItems.forEach((item) => item.addEventListener("change", () => {
    updateChecklist();
    persistPlannerDraft();
}));
plannerForm.addEventListener("submit", handlePlannerSubmit);
plannerForm.addEventListener("input", () => {
    clearPlannerErrors();
    persistPlannerDraft();
});
plannerForm.addEventListener("change", () => {
    clearPlannerErrors();
    persistPlannerDraft();
});
savedProjectFilter.addEventListener("change", renderSavedProjects);

tabButtons.forEach((button, index) => {
    button.addEventListener("click", () => selectTab(button));
    button.addEventListener("keydown", (event) => {
        const directions = { ArrowLeft: -1, ArrowRight: 1 };
        let nextIndex;

        if (event.key in directions) {
            nextIndex = (index + directions[event.key] + tabButtons.length) % tabButtons.length;
        } else if (event.key === "Home") {
            nextIndex = 0;
        } else if (event.key === "End") {
            nextIndex = tabButtons.length - 1;
        } else {
            return;
        }

        event.preventDefault();
        selectTab(tabButtons[nextIndex]);
        tabButtons[nextIndex].focus();
    });
});

navToggle.addEventListener("click", () => {
    setMenuOpen(navToggle.getAttribute("aria-expanded") !== "true");
});

navLinks.forEach((link) => {
    link.addEventListener("click", () => {
        setCurrentNav(link.hash.slice(1));
        setMenuOpen(false);
    });
});

featureFilters.forEach((button) => {
    button.addEventListener("click", () => filterFeatures(button.dataset.featureFilter));
});

document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
        return;
    }

    const opener = event.target.closest("[data-dialog-open]");
    if (opener) {
        document.getElementById(opener.dataset.dialogOpen)?.showModal();
        return;
    }

    event.target.closest("[data-dialog-close]")?.closest("dialog")?.close();
});

document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
});

window.addEventListener("hashchange", () => updateCurrentNav());
window.addEventListener("popstate", restoreCurrentNav);
window.addEventListener("load", restoreCurrentNav);
window.addEventListener("scroll", updateCurrentNavFromScroll, { passive: true });
mobileMenu.addEventListener("change", () => setMenuOpen(false));

setMenuOpen(false);
filterFeatures("all");
updateCurrentNav();
restorePlannerDraft();
renderSavedProjects();
