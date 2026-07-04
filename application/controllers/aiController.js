const { generateResponse } = require("../services/aiService");
const { fetchProfileEntries } = require("../services/profileService");
const { getJobById } = require("../services/jobsService");
const { buildResumePrompt } = require("../services/ai/resumeAi");


async function handleAiRequest(req, res) {
    try{
        const { prompt } = req.body;

        const result = await generateResponse(prompt);

        res.json({
            success: true,
            data: result
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: "AI processing failed"
        });
    }
}


async function generateResume(jobId) {
  const status = document.getElementById("resume-status");

  if (status) {
    status.innerText = "Generating resume content...";
  }

  try {
    const response = await fetch("/api/resume/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ jobId })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to generate resume.");
    }

    const resume = data.resume;

    document.getElementById("resume-name").textContent = resume.name || "Student Name";
    document.getElementById("resume-contact").textContent = resume.contact || "";
    document.getElementById("resume-education").textContent = resume.education || "";

    document.getElementById("resume-skills").innerHTML =
      (resume.skills || [])
        .map(skill => `<p>• ${escapeHtml(skill)}</p>`)
        .join("");

    document.getElementById("resume-projects").innerHTML =
      (resume.projects || [])
        .map(project => `<p>${escapeHtml(project)}</p>`)
        .join("");

    document.getElementById("resume-experience").innerHTML =
      (resume.experience || [])
        .map(exp => `
          <div class="experience-item">
            <p class="job-title">${escapeHtml(exp.title || "")}</p>
            <p class="job-meta">${escapeHtml(exp.meta || "")}</p>
            ${(exp.bullets || [])
              .map(bullet => `<p class="job-desc">• ${escapeHtml(bullet)}</p>`)
              .join("")}
          </div>
        `)
        .join("");

    if (status) {
      status.innerText = "Resume generated successfully.";
    }

  } catch (error) {
    console.error("Generate resume error:", error);

    if (status) {
      status.innerText = "Error generating resume.";
    }
  }
}

module.exports = { handleAiRequest, generateResume };