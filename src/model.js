import { AzureOpenAI } from "openai";

const AZURE_OPENAI_ENDPOINT =
  "";
const AZURE_OPENAI_KEY =
  "";
const AZURE_OPENAI_DEPLOYMENT = "gpt-4o";
const AZURE_OPENAI_API_VERSION = "2024-08-01-preview";

export async function completion(prompt, imageData = null) {
  try {
    const client = new AzureOpenAI({
      endpoint: AZURE_OPENAI_ENDPOINT,
      apiKey: AZURE_OPENAI_KEY,
      deployment: AZURE_OPENAI_DEPLOYMENT,
      apiVersion: AZURE_OPENAI_API_VERSION,
      dangerouslyAllowBrowser: true,
    });

    let content;

    if (imageData) {
      content = [
        { type: "text", text: prompt },
        {
          type: "image_url",
          image_url: {
            url: imageData,
          },
        },
      ];
    } else {
      content = prompt;
    }

    const response = await client.chat.completions.create({
      messages: [
        {
          role: "user",
          content: content,
        },
      ],
      max_tokens: 2000,
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error("Error calling Azure OpenAI:", error);
    throw error;
  }
}
