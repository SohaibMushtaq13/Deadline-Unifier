document.addEventListener("DOMContentLoaded", () => {
        // --- STATE MANAGEMENT ---
        let deadlines = [];
        let completedDeadlines = [];
        let userName = "";

        const loadData = () => {
          deadlines = JSON.parse(localStorage.getItem("deadlines")) || [];
          completedDeadlines =
            JSON.parse(localStorage.getItem("completedDeadlines")) || [];
          userName = localStorage.getItem("userName") || "";

          if (!userName) {
            userName = prompt("Welcome! What's your name?") || "Student";
            saveName();
          }
          renderAll();
        };

        const saveData = () => {
          localStorage.setItem("deadlines", JSON.stringify(deadlines));
          localStorage.setItem(
            "completedDeadlines",
            JSON.stringify(completedDeadlines)
          );
        };

        const saveName = () => {
          localStorage.setItem("userName", userName);
        };

        // --- ELEMENTS ---
        const deadlineList = document.getElementById("deadline-list");
        const addDeadlineBtn = document.getElementById("add-deadline-btn");
        const modal = document.getElementById("deadline-modal");
        const modalContent = modal.querySelector("div");
        const closeModalBtn = document.getElementById("close-modal-btn");
        const deadlineForm = document.getElementById("deadline-form");
        const priorityButtons = document.querySelectorAll(".priority-btn");
        const navLinks = document.querySelectorAll(".nav-link");
        const pages = document.querySelectorAll(".page");
        const themeButtons = document.querySelectorAll(".theme-btn");
        const colorSwatches = document.querySelectorAll(".color-swatch");
        const focusBtn = document.getElementById("focus-btn");
        const restartTimerBtn = document.getElementById("restart-timer-btn");
        const timerDisplay = document.getElementById("timer-display");
        const mainHeader = document.getElementById("main-header");
        const courseListEl = document.getElementById("course-list");
        const exportActiveBtn = document.getElementById("export-active-btn");
        const exportCompletedBtn = document.getElementById(
          "export-completed-btn"
        );
        const userGreeting = document.getElementById("user-greeting");
        const headerSummary = document.getElementById("header-summary");
        const userNameInput = document.getElementById("user-name-input");
        const completedListContainer = document.getElementById(
          "completed-list-container"
        );
        const clearLogbookBtn = document.getElementById("clear-logbook-btn");
        const confirmationModal = document.getElementById("confirmation-modal");
        const confirmationModalContent = confirmationModal.querySelector("div");
        const confirmActionBtn = document.getElementById("confirm-action-btn");
        const confirmCancelBtn = document.getElementById("confirm-cancel-btn");
        let onConfirmAction = null;

        // --- FOCUS TIMER ---
        let timerInterval = null;
        let timeRemaining = 25 * 60;

        const updateTimerDisplay = () => {
          const minutes = Math.floor(timeRemaining / 60)
            .toString()
            .padStart(2, "0");
          const seconds = (timeRemaining % 60).toString().padStart(2, "0");
          timerDisplay.textContent = `${minutes}:${seconds}`;
        };

        const startTimer = () => {
          if (timerInterval) return;
          focusBtn.textContent = "Pause";
          mainHeader.classList.add(
            "accent-bg",
            "p-4",
            "rounded-lg",
            "text-white",
            "subtle-pulse"
          );

          timerInterval = setInterval(() => {
            timeRemaining--;
            updateTimerDisplay();
            if (timeRemaining <= 0) {
              stopTimer(true);
            }
          }, 1000);
        };

        const pauseTimer = () => {
          clearInterval(timerInterval);
          timerInterval = null;
          focusBtn.textContent = "Resume";
          mainHeader.classList.remove("subtle-pulse");
        };

        const stopTimer = (reset = false) => {
          clearInterval(timerInterval);
          timerInterval = null;
          if (reset) timeRemaining = 25 * 60;
          updateTimerDisplay();
          focusBtn.textContent = "Start Focusing";
          mainHeader.classList.remove(
            "accent-bg",
            "p-4",
            "rounded-lg",
            "text-white",
            "subtle-pulse"
          );
        };

        focusBtn.addEventListener("click", () => {
          if (timerInterval) pauseTimer();
          else startTimer();
        });

        restartTimerBtn.addEventListener("click", () => stopTimer(true));

        // --- RENDER FUNCTIONS ---
        const renderAll = () => {
          renderHeader();
          renderDeadlines();
          renderCourses();
          renderLogbook();
          saveData();
        };

        const renderHeader = () => {
          userGreeting.textContent = `Good Morning! , ${userName}!`;
          const upcomingCount = deadlines.length;
          headerSummary.textContent =
            upcomingCount > 0
              ? `You have ${upcomingCount} deadline${
                  upcomingCount > 1 ? "s" : ""
                } this week. Let's get it done!`
              : "You're all caught up. Great job!";
          userNameInput.value = userName;
        };

        const renderDeadlines = () => {
          deadlineList.innerHTML = "";
          if (deadlines.length === 0) {
            deadlineList.innerHTML = `<div class="text-center p-8 bg-light-card dark:bg-dark-card rounded-lg"><p class="text-light-subtext dark:text-dark-subtext">No active deadlines. Add one to get started!</p></div>`;
            return;
          }
          deadlines.forEach((d) => {
            const priorityClasses = {
              High: "border-light-priority-high dark:border-dark-priority-high",
              Medium:
                "border-light-priority-medium dark:border-dark-priority-medium",
              Low: "border-light-priority-low dark:border-dark-priority-low",
            };
            const completedSubtasks = d.subtasks.filter((t) => t.done).length;
            const dueDate = new Date(d.dueDate);
            const today = new Date();
            const diffTime = dueDate.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            const dueText =
              diffDays >= 0
                ? `Due in ${diffDays} day${diffDays !== 1 ? "s" : ""}`
                : `Overdue`;
            const isPrepared = d.progress === 100;

            const card = document.createElement("div");
            card.className = `deadline-card bg-light-card dark:bg-dark-card p-4 rounded-lg shadow-sm border-l-4 ${
              priorityClasses[d.priority]
            } transition-all duration-300`;
            card.dataset.id = d.id;
            card.innerHTML = `
                <div class="flex justify-between items-start">
                    <div class="cursor-pointer flex-1" data-action="expand">
                        <p class="font-bold text-lg text-light-text dark:text-dark-text">${
                          d.name
                        }</p>
                        <div class="flex items-center gap-2 mt-1">
                            <span class="text-sm font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">${
                              d.course
                            }</span>
                            <span class="text-sm text-light-subtext dark:text-dark-subtext">${dueText}</span>
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        <div class="flex items-center gap-2 text-sm text-light-subtext dark:text-dark-subtext ${
                          isPrepared ? "hidden" : ""
                        }">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                            <span>${completedSubtasks}/${
              d.subtasks.length
            }</span>
                        </div>
                        <button class="edit-btn text-light-subtext dark:text-dark-subtext hover:text-light-primary dark:hover:text-dark-primary">
                             <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>
                        </button>
                        <button class="complete-btn text-light-subtext dark:text-dark-subtext hover:text-light-success dark:hover:text-dark-success">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </button>
                        <button class="delete-btn text-light-subtext dark:text-dark-subtext hover:text-light-priority-high dark:hover:text-dark-priority-high">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                    </div>
                </div>
                <div class="mt-4 ${isPrepared ? "hidden" : ""}">
                    <div class="w-full bg-light-bg dark:bg-dark-bg rounded-full h-1.5">
                        <div class="accent-bg h-1.5 rounded-full" style="width: ${
                          d.progress
                        }%"></div>
                    </div>
                </div>
                <div class="preparation-complete mt-4 text-center p-3 bg-light-success/20 text-light-success rounded-lg ${
                  isPrepared ? "flex" : "hidden"
                } items-center justify-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <span class="font-semibold">Preparation Completed</span>
                </div>
                <div class="subtask-list mt-4 pt-4 border-t border-light-border dark:border-dark-border hidden ${
                  isPrepared ? "!hidden" : ""
                }">
                    <h4 class="font-semibold mb-2">Sub-tasks</h4>
                    <div class="space-y-2">
                        ${d.subtasks
                          .map(
                            (task, index) => `
                            <label class="flex items-center gap-3 text-sm">
                                <input type="checkbox" data-task-index="${index}" class="h-4 w-4 rounded accent-color-control" ${
                              task.done ? "checked" : ""
                            }>
                                <span class="${
                                  task.done
                                    ? "line-through text-light-subtext dark:text-dark-subtext"
                                    : ""
                                }">${task.name}</span>
                            </label>
                        `
                          )
                          .join("")}
                    </div>
                </div>
            `;
            deadlineList.appendChild(card);
          });
        };

        const renderCourses = () => {
          const courses = [...new Set(deadlines.map((d) => d.course))];
          courseListEl.innerHTML =
            courses.length > 0
              ? courses
                  .map(
                    (c) =>
                      `<li class="bg-light-card dark:bg-dark-card p-3 rounded-lg text-sm">${c}</li>`
                  )
                  .join("")
              : `<li class="text-sm text-light-subtext dark:text-dark-subtext">No courses yet.</li>`;
        };

        const renderLogbook = () => {
          completedListContainer.innerHTML = "";
          if (completedDeadlines.length === 0) {
            completedListContainer.innerHTML = `<p class="text-center text-light-subtext dark:text-dark-subtext p-4">You haven't completed any tasks yet.</p>`;
            return;
          }
          const list = document.createElement("ul");
          list.className = "space-y-2";
          completedDeadlines
            .sort(
              (a, b) => new Date(b.completedDate) - new Date(a.completedDate)
            )
            .forEach((d) => {
              const item = document.createElement("li");
              item.className =
                "p-3 bg-light-bg dark:bg-dark-bg rounded-lg flex justify-between items-center";
              item.innerHTML = `
                <div>
                    <p class="font-semibold">${d.name}</p>
                    <p class="text-sm text-light-subtext dark:text-dark-subtext">${
                      d.course
                    }</p>
                </div>
                <p class="text-sm text-light-subtext dark:text-dark-subtext">Completed: ${new Date(
                  d.completedDate
                ).toLocaleDateString()}</p>
            `;
              list.appendChild(item);
            });
          completedListContainer.appendChild(list);
        };

        // --- MODAL & FORM HANDLING ---
        const openModal = (deadlineToEdit = null) => {
          deadlineForm.reset();
          const modalTitle = document.getElementById("modal-title");
          const modalSubmitBtn = document.getElementById("modal-submit-btn");
          const deadlineIdInput = document.getElementById("deadline-id");

          if (deadlineToEdit) {
            // Edit Mode
            modalTitle.textContent = "Edit Deadline";
            modalSubmitBtn.textContent = "Update Deadline";
            deadlineIdInput.value = deadlineToEdit.id;
            document.getElementById("deadline-name").value =
              deadlineToEdit.name;
            document.getElementById("deadline-course").value =
              deadlineToEdit.course;
            document.getElementById("deadline-date").value =
              deadlineToEdit.dueDate;
            document.getElementById("deadline-subtasks").value =
              deadlineToEdit.subtasks.map((t) => t.name).join("\n");

            document.getElementById("deadline-priority").value =
              deadlineToEdit.priority;
            priorityButtons.forEach((btn) => {
              const isSelected =
                btn.dataset.priority === deadlineToEdit.priority;
              btn.classList.remove(
                "border-transparent",
                "border-light-priority-high",
                "border-light-priority-medium",
                "border-light-priority-low"
              );
              btn.classList.add(
                isSelected
                  ? `border-light-priority-${btn.dataset.priority.toLowerCase()}`
                  : "border-transparent"
              );
            });
          } else {
            // Add Mode
            modalTitle.textContent = "Add New Deadline";
            modalSubmitBtn.textContent = "Save Deadline";
            deadlineIdInput.value = "";
            document.getElementById("deadline-priority").value = "Medium";
            priorityButtons.forEach((btn) => {
              const isSelected = btn.dataset.priority === "Medium";
              btn.classList.remove(
                "border-transparent",
                "border-light-priority-high",
                "border-light-priority-medium",
                "border-light-priority-low"
              );
              btn.classList.add(
                isSelected
                  ? "border-light-priority-medium"
                  : "border-transparent"
              );
            });
          }

          modal.classList.remove("hidden");
          setTimeout(() => {
            modalContent.classList.remove("opacity-0", "-translate-y-10");
          }, 10);
        };

        const closeModal = () => {
          modalContent.classList.add("opacity-0", "-translate-y-10");
          setTimeout(() => {
            modal.classList.add("hidden");
          }, 300);
        };

        addDeadlineBtn.addEventListener("click", () => openModal());
        closeModalBtn.addEventListener("click", closeModal);
        modal.addEventListener("click", (e) => {
          if (e.target === modal) closeModal();
        });

        priorityButtons.forEach((button) => {
          button.addEventListener("click", () => {
            const priority = button.dataset.priority;
            document.getElementById("deadline-priority").value = priority;
            priorityButtons.forEach((btn) => {
              btn.classList.remove(
                "border-transparent",
                "border-light-priority-high",
                "border-light-priority-medium",
                "border-light-priority-low"
              );
              btn.classList.add(
                btn.dataset.priority === priority
                  ? `border-light-priority-${priority.toLowerCase()}`
                  : "border-transparent"
              );
            });
          });
        });

        deadlineForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const deadlineId = document.getElementById("deadline-id").value;
          const deadlineData = {
            name: document.getElementById("deadline-name").value,
            course: document.getElementById("deadline-course").value,
            dueDate: document.getElementById("deadline-date").value,
            priority: document.getElementById("deadline-priority").value,
          };
          const subtaskNames = document
            .getElementById("deadline-subtasks")
            .value.split("\n")
            .filter((t) => t.trim() !== "");

          if (deadlineId) {
            // Update existing deadline
            const deadline = deadlines.find((d) => d.id == deadlineId);
            if (deadline) {
              Object.assign(deadline, deadlineData);
              const updatedSubtasks = subtaskNames.map((name) => {
                const existing = deadline.subtasks.find((s) => s.name === name);
                return existing || { name, done: false };
              });
              deadline.subtasks = updatedSubtasks;

              const completed = deadline.subtasks.filter((t) => t.done).length;
              deadline.progress =
                deadline.subtasks.length > 0
                  ? Math.round((completed / deadline.subtasks.length) * 100)
                  : 0;
            }
          } else {
            // Add new deadline
            deadlines.push({
              ...deadlineData,
              id: Date.now(),
              subtasks: subtaskNames.map((name) => ({ name, done: false })),
              progress: 0,
            });
          }

          renderAll();
          closeModal();
        });

        // --- INTERACTIVITY ---
        deadlineList.addEventListener("click", (e) => {
          const card = e.target.closest(".deadline-card");
          if (!card) return;
          const deadlineId = parseInt(card.dataset.id);
          const deadline = deadlines.find((d) => d.id === deadlineId);
          if (!deadline) return;

          if (e.target.closest(".delete-btn")) {
            deadlines = deadlines.filter((d) => d.id !== deadlineId);
            renderAll();
            return;
          }

          if (e.target.closest(".edit-btn")) {
            openModal(deadline);
            return;
          }

          if (e.target.closest(".complete-btn")) {
            deadline.completedDate = new Date().toISOString();
            completedDeadlines.push(deadline);
            deadlines = deadlines.filter((d) => d.id !== deadlineId);
            renderAll();
            return;
          }

          if (e.target.matches('input[type="checkbox"]')) {
            const taskIndex = parseInt(e.target.dataset.taskIndex);
            deadline.subtasks[taskIndex].done = e.target.checked;
            const completed = deadline.subtasks.filter((t) => t.done).length;
            deadline.progress =
              deadline.subtasks.length > 0
                ? Math.round((completed / deadline.subtasks.length) * 100)
                : 0;

            renderAll();
            const refreshedCard = deadlineList.querySelector(
              `.deadline-card[data-id="${deadlineId}"]`
            );
            if (refreshedCard)
              refreshedCard
                .querySelector(".subtask-list")
                .classList.remove("hidden");
            return;
          }

          if (e.target.closest('[data-action="expand"]')) {
            const subtaskList = card.querySelector(".subtask-list");
            const isExpanded = !subtaskList.classList.contains("hidden");
            document
              .querySelectorAll(".deadline-card .subtask-list")
              .forEach((list) => list.classList.add("hidden"));
            if (!isExpanded) subtaskList.classList.remove("hidden");
          }
        });

        // --- CONFIRMATION MODAL ---
        const showConfirmation = (title, message, onConfirm) => {
          document.getElementById("confirmation-title").textContent = title;
          document.getElementById("confirmation-message").textContent = message;
          onConfirmAction = onConfirm;
          confirmationModal.classList.remove("hidden");
          setTimeout(
            () =>
              confirmationModalContent.classList.remove(
                "opacity-0",
                "-translate-y-10"
              ),
            10
          );
        };

        const hideConfirmation = () => {
          confirmationModalContent.classList.add(
            "opacity-0",
            "-translate-y-10"
          );
          setTimeout(() => {
            confirmationModal.classList.add("hidden");
            onConfirmAction = null;
          }, 300);
        };

        confirmActionBtn.addEventListener("click", () => {
          if (onConfirmAction) onConfirmAction();
          hideConfirmation();
        });
        confirmCancelBtn.addEventListener("click", hideConfirmation);

        // --- NAVIGATION & SETTINGS ---
        navLinks.forEach((link) => {
          link.addEventListener("click", (e) => {
            e.preventDefault();
            const pageId = link.dataset.page;
            navLinks.forEach((l) =>
              l.classList.remove(
                "active-nav-link",
                "bg-light-bg",
                "dark:bg-dark-bg"
              )
            );
            link.classList.add(
              "active-nav-link",
              "bg-light-bg",
              "dark:bg-dark-bg"
            );
            pages.forEach((page) =>
              page.classList.toggle("hidden", page.id !== `${pageId}-page`)
            );
          });
        });

        userNameInput.addEventListener("change", (e) => {
          userName = e.target.value;
          saveName();
          renderHeader();
        });

        const applyTheme = (theme) => {
          document.documentElement.className = theme;
          localStorage.setItem("theme", theme);
        };

        const applyAccentColor = (color) => {
          document.documentElement.style.setProperty("--accent-color", color);
          localStorage.setItem("accentColor", color);
        };

        themeButtons.forEach((button) =>
          button.addEventListener("click", () =>
            applyTheme(button.dataset.theme)
          )
        );

        colorSwatches.forEach((swatch) => {
          swatch.addEventListener("click", () => {
            applyAccentColor(swatch.dataset.color);
            colorSwatches.forEach((s) =>
              s.classList.remove(
                "ring-2",
                "ring-light-primary",
                "dark:ring-dark-primary"
              )
            );
            swatch.classList.add(
              "ring-2",
              "ring-light-primary",
              "dark:ring-dark-primary"
            );
          });
        });

        clearLogbookBtn.addEventListener("click", () => {
          showConfirmation(
            "Clear Logbook?",
            "This will permanently delete all completed tasks. This action cannot be undone.",
            () => {
              completedDeadlines = [];
              renderAll();
            }
          );
        });

        exportActiveBtn.addEventListener("click", () => {
          const { jsPDF } = window.jspdf;
          const doc = new jsPDF();
          doc.text("Active Deadlines", 14, 16);
          doc.autoTable({
            startY: 20,
            head: [["Task Name", "Course", "Due Date", "Priority"]],
            body: deadlines.map((d) => [
              d.name,
              d.course,
              new Date(d.dueDate).toLocaleDateString(),
              d.priority,
            ]),
          });
          doc.save(`${userName}_active_deadlines.pdf`);
        });

        exportCompletedBtn.addEventListener("click", () => {
          const { jsPDF } = window.jspdf;
          const doc = new jsPDF();
          doc.text("Completed Deadlines", 14, 16);
          doc.autoTable({
            startY: 20,
            head: [["Task Name", "Course", "Completed Date"]],
            body: completedDeadlines.map((d) => [
              d.name,
              d.course,
              new Date(d.completedDate).toLocaleDateString(),
            ]),
          });
          doc.save(`${userName}_completed_deadlines.pdf`);
        });

        // --- INITIALIZATION ---
        const init = () => {
          const savedTheme = localStorage.getItem("theme") || "light";
          const savedColor = localStorage.getItem("accentColor") || "#F28F3B";
          applyTheme(savedTheme);
          applyAccentColor(savedColor);
          document
            .querySelector(`.color-swatch[data-color="${savedColor}"]`)
            ?.classList.add(
              "ring-2",
              "ring-light-primary",
              "dark:ring-dark-primary"
            );
          loadData();
          updateTimerDisplay();
        };

        init();
      });