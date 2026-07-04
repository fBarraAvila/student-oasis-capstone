const OpenAI = require("openai");

const client = new OpenAI({
  baseURL: "https://router.huggingface.co/v1",
  apiKey: process.env.HF_TOKEN
});

function buildResumePrompt({ userProfile, jobListing, projects = [] }) {
  return `
You are generating a full resume for a Computer Science student.

Student Profile:
- Name: ${userProfile.first_name || ""} ${userProfile.last_name || ""}
- Email: ${userProfile.email || ""}
- Major: ${userProfile.major || ""}
- School Year: ${userProfile.school_year || ""}
- GPA: ${userProfile.gpa || ""}
- Interests: ${userProfile.interests || ""}
- Career Aspirations: ${userProfile.career_aspirations || ""}

Target Job:
- Company: ${jobListing.company_name || ""}
- Role: ${jobListing.job_title || ""}
- Location: ${jobListing.location || ""}

Projects:
${projects.length ? projects.map(p => `- ${p.title}: ${p.description}`).join("\n") : "- No project data provided"}

Return ONLY valid JSON in this exact structure:
{
  "name": "FULL NAME",
  "contact": "email | location",
  "education": "Degree, School, Expected Graduation",
  "skills": ["skill 1", "skill 2", "skill 3"],
  "projects": ["project bullet 1", "project bullet 2", "project bullet 3"],
  "experience": [
    {
      "title": "Role Title",
      "meta": "Organization | Date",
      "bullets": ["bullet 1", "bullet 2", "bullet 3"]
    }
  ]
}

Do not include markdown.
Do not include explanations.
`;
}

async function generateResumeBullets(prompt) {
  const response = await client.chat.completions.create({
    model: process.env.HF_MODEL || "Qwen/Qwen2.5-7B-Instruct",
    messages: [
      {
        role: "system",
        content: "You generate resume JSON only. Do not include markdown or explanations."
      },
      {
        role: "user",
        content: prompt
      }
    ],
    temperature: 0.4
  });

  return response.choices[0].message.content;
}

module.exports = {
  buildResumePrompt,
  generateResumeBullets
};