import "./draft-notice.css";
import { projectMessages } from "./messages.js";

export function createDraftNotice(
  root,
  saveId,
  projectStatus,
  returnToDraft,
  separateHost,
) {
  const saveButton = document.getElementById(saveId);
  const saveActions = saveButton.parentElement;
  const statusParent = projectStatus.parentElement;
  const statusNext = projectStatus.nextSibling;
  const notice = document.createElement("aside");
  notice.className = "draft-notice";
  notice.hidden = true;
  const message = document.createElement("p");
  message.setAttribute("role", "status");
  const dismiss = document.createElement("button");
  dismiss.type = "button";
  dismiss.className = "draft-notice-close";
  dismiss.textContent = "×";
  const actions = document.createElement("div");
  actions.className = "draft-notice-actions";
  const save = document.createElement("a");
  const back = document.createElement("button");
  back.type = "button";
  back.addEventListener("click", () => {
    if (window.confirm(copy().returnToDraftConfirm)) returnToDraft();
  });
  save.href = `#${saveId}`;
  save.addEventListener("click", (event) => {
    event.preventDefault();
    saveButton.scrollIntoView({ block: "center" });
    saveButton.focus({ preventScroll: true });
  });
  dismiss.addEventListener("click", () => {
    notice.hidden = true;
    if (issue === "separateDraft") saveActions.append(back);
    root.focus({ preventScroll: true });
  });
  actions.append(save, back);
  notice.append(message, dismiss, actions);
  root.append(notice);
  let issue;
  const copy = () =>
    projectMessages[document.documentElement.lang] || projectMessages.id;
  function localize() {
    if (!issue) return;
    const text = copy();
    message.textContent = text[issue];
    dismiss.setAttribute("aria-label", text.dismissDraftNotice);
    dismiss.title = text.dismissDraftNotice;
    save.textContent = text.save;
    back.textContent = text.returnToDraft;
  }
  return {
    localize,
    positionSaveStatus(besideSave) {
      if (besideSave) {
        if (saveActions.nextElementSibling !== projectStatus)
          saveActions.after(projectStatus);
      } else if (projectStatus.parentElement !== statusParent) {
        statusParent.insertBefore(projectStatus, statusNext);
      }
    },
    show(code) {
      issue = code;
      if (separateHost) {
        const host = code === "separateDraft" ? separateHost : root;
        if (notice.parentElement !== host) host.append(notice);
      }
      actions.append(back);
      back.hidden = code !== "separateDraft";
      notice.hidden = false;
      localize();
    },
    hide() {
      issue = undefined;
      back.hidden = true;
      notice.hidden = true;
    },
  };
}
