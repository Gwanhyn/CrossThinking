import cors from "cors";
import express from "express";
import { z } from "zod";

import { exampleQuestions, integrationProfiles } from "./data/knowledge-base.js";
import { generateGuide } from "./services/guide-service.js";

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use(cors());
app.use(express.json());

app.get("/api/health", (_request, response) => {
  response.json({
    status: "ok",
    service: "CrossThink API"
  });
});

app.get("/api/config", (_request, response) => {
  response.json({
    appName: "CrossThink",
    slogan: "用另一个学科的思维，重新看问题",
    description: "一个面向高校与创新项目场景的跨学科思维引导产品原型。",
    examples: exampleQuestions,
    integrations: integrationProfiles
  });
});

app.post("/api/guide", (request, response) => {
  const schema = z.object({
    question: z.string().min(4, "请输入更完整的问题")
  });

  const parsed = schema.safeParse(request.body);

  if (!parsed.success) {
    response.status(400).json({
      message: parsed.error.issues[0]?.message ?? "参数错误"
    });
    return;
  }

  const result = generateGuide(parsed.data.question);
  response.json(result);
});

app.post("/api/analyze/external", (request, response) => {
  response.status(501).json({
    status: "reserved",
    message: "真实模型分析接口已预留，后续可接入 Dify、OpenAI 兼容服务或自建模型网关。",
    expectedPayload: {
      question: "string",
      provider: "openai-compatible | dify | custom",
      apiKey: "optional",
      baseUrl: "optional",
      workflowId: "optional"
    },
    requestPreview: request.body ?? null
  });
});

app.listen(port, () => {
  console.log(`CrossThink API listening on http://localhost:${port}`);
});
