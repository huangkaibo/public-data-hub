import { useState, useCallback } from "react";
import "./App.css";
import { completion } from "./model.js";
import Button from "@mui/material/Button";
import VisibilityIcon from "@mui/icons-material/Visibility";
import ReactMarkdown from "react-markdown";

// Constants
const DEFAULT_PROMPT = `You are an accessibility expert analyzing Figma designs for screen reader compatibility. Please analyze this design image and provide a detailed accessibility report.

Your analysis should:
1. Identify all interactive elements (buttons, links, form fields, etc.)
2. Identify all informative elements (headings, labels, instructions, etc.)
3. For each element, provide:
   - Element type
   - Screen reader text that should be announced
   - Whether it's interactive or informative
   - Any accessibility concerns or recommendations

Format your response as a structured report with clear sections for each element.`;

// Styles
const STYLES = {
  container: { minHeight: "100vh", display: "flex", flexDirection: "column" },
  header: {
    backgroundColor: "white",
    borderBottom: "1px solid #f0f0f0",
    padding: "12px 16px",
  },
  mainContent: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "16px",
  },
  gridContainer: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
    width: "100%",
    maxWidth: "1200px",
  },
  card: {
    borderRadius: "8px",
    border: "1px solid #f0f0f0",
    boxShadow: "none",
    backgroundColor: "white",
  },
  cardContent: { padding: "16px" },
  title: {
    fontSize: "1.1rem",
    fontWeight: 600,
    marginBottom: "8px",
    textAlign: "left",
  },
  subtitle: {
    marginBottom: "12px",
    color: "#666",
    lineHeight: "1.5",
    textAlign: "left",
    fontSize: "0.875rem",
  },
  uploadArea: {
    border: "2px dashed #e0e0e0",
    borderRadius: "8px",
    padding: "16px",
    textAlign: "center",
    minHeight: "320px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
    transition: "all 0.3s ease",
  },
  uploadAreaHover: { borderColor: "#bbb", backgroundColor: "#fafafa" },
  uploadAreaDrag: { borderColor: "#999" },
  imagePreview: {
    maxWidth: "100%",
    maxHeight: "220px",
    objectFit: "contain",
    borderRadius: "4px",
  },
  fileName: { fontWeight: 500, color: "#333", fontSize: "0.875rem" },
  icon: { color: "#999", fontSize: "20px", marginBottom: "4px" },
  noFrameText: {
    fontWeight: 500,
    marginBottom: "4px",
    color: "#333",
    fontSize: "1rem",
  },
  helperText: {
    color: "#666",
    lineHeight: "1.4",
    textAlign: "left",
    fontSize: "0.875rem",
  },
  analyzeButton: {
    marginTop: "8px",
    width: "100%",
    paddingTop: "12px",
    paddingBottom: "12px",
    fontWeight: 600,
    textTransform: "none",
    fontSize: "1rem",
  },
  analyzeButtonDisabled: {
    backgroundColor: "#e0e0e0",
    color: "#999",
    cursor: "not-allowed",
  },
  analyzeButtonEnabled: {
    backgroundColor: "#000",
    color: "white",
    cursor: "pointer",
  },
  resultsHeader: {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    marginBottom: "12px",
  },
  copyButton: {
    textTransform: "none",
    fontWeight: 500,
    fontSize: "0.875rem",
    paddingLeft: "8px",
    paddingRight: "8px",
    paddingTop: "4px",
    paddingBottom: "4px",
    transition: "all 0.3s ease",
  },
  copyButtonDefault: {
    color: "#666",
    borderColor: "#ddd",
    backgroundColor: "#f5f5f5",
  },
  copyButtonCopied: {
    color: "#4caf50",
    borderColor: "#4caf50",
    backgroundColor: "#e8f5e8",
  },
  resultsArea: {
    minHeight: "320px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "calc(100% - 50px)",
  },
  resultsContainer: {
    height: "100%",
    width: "100%",
    padding: "16px",
    backgroundColor: "#fafafa",
    borderRadius: "8px",
    border: "1px solid #f0f0f0",
    boxSizing: "border-box",
  },
  loadingText: { fontWeight: 500, color: "#666", fontSize: "1rem" },
  readyText: {
    fontWeight: 500,
    color: "#666",
    marginBottom: "12px",
    fontSize: "1rem",
  },
  readySubtext: { color: "#888", lineHeight: "1.6", fontSize: "0.875rem" },
  markdownComponents: {
    h1: {
      fontWeight: 600,
      marginBottom: "8px",
      marginTop: "8px",
      color: "#333",
      fontSize: "1rem",
    },
    h2: {
      fontWeight: 600,
      marginBottom: "12px",
      marginTop: "8px",
      color: "#444",
      fontSize: "0.875rem",
    },
    p: {
      marginBottom: "12px",
      lineHeight: "1.6",
      color: "#555",
      fontSize: "0.875rem",
      textAlign: "left",
    },
    ul: { marginBottom: "8px", paddingLeft: "16px", textAlign: "left" },
    li: {
      marginBottom: "4px",
      lineHeight: "1.6",
      color: "#555",
      fontSize: "0.875rem",
      textAlign: "left",
    },
    code: {
      backgroundColor: "#f5f5f5",
      padding: "2px 4px",
      borderRadius: "4px",
      fontFamily: "monospace",
      fontSize: "0.875rem",
    },
  },
};

function App() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [analysisResult, setAnalysisResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [contentHeight, setContentHeight] = useState("320px");
  const [copied, setCopied] = useState(false);

  const calculateContentHeight = useCallback((content) => {
    if (!content) return "320px";
    const charCount = content.length;
    if (charCount < 200) return "320px";
    if (charCount < 500) return "400px";
    if (charCount < 1000) return "500px";
    if (charCount < 2000) return "600px";
    return "700px";
  }, []);

  const handleImageUpload = useCallback((event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.currentTarget.style.borderColor = "#ccc";
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith("image/")) {
      const file = files[0];
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const analyzeAccessibility = useCallback(async () => {
    if (!imagePreview) return;

    setLoading(true);
    try {
      const customPrompt = window.prompt;
      const accessibilityPrompt = customPrompt || DEFAULT_PROMPT;

      const result = await completion(accessibilityPrompt, imagePreview);
      setAnalysisResult(result);
      setContentHeight(calculateContentHeight(result));
    } catch (error) {
      setAnalysisResult("Error analyzing accessibility: " + error.message);
      setContentHeight("320px");
    } finally {
      setLoading(false);
    }
  }, [imagePreview, calculateContentHeight]);

  const copyReport = useCallback(() => {
    navigator.clipboard
      .writeText(analysisResult)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch((error) => {
        console.error("Failed to copy: ", error);
      });
  }, [analysisResult]);

  return (
    <div style={STYLES.container}>
      {/* Header */}
      <div style={STYLES.header}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        ></div>
      </div>

      {/* Main Content */}
      <div style={STYLES.mainContent}>
        <div style={STYLES.gridContainer}>
          {/* Left Side - Upload Area */}
          <div style={{ ...STYLES.card, minHeight: contentHeight }}>
            <div style={STYLES.cardContent}>
              <div style={STYLES.title}>Frame to Analyze</div>
              <div style={STYLES.subtitle}>
                Select a frame from your Figma design or{" "}
                <span
                  style={{
                    color: "#1976d2",
                    cursor: "pointer",
                    textDecoration: "underline",
                  }}
                  onClick={() =>
                    document.getElementById("frame-upload").click()
                  }
                >
                  upload an image file
                </span>
              </div>

              <div
                style={STYLES.uploadArea}
                onMouseOver={(e) => {
                  Object.assign(e.currentTarget.style, STYLES.uploadAreaHover);
                }}
                onMouseOut={(e) => {
                  Object.assign(e.currentTarget.style, {
                    borderColor: "#e0e0e0",
                    backgroundColor: "white",
                  });
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  Object.assign(e.currentTarget.style, STYLES.uploadAreaDrag);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  e.currentTarget.style.borderColor = "#ccc";
                }}
                onDrop={handleDrop}
                onClick={() => document.getElementById("frame-upload").click()}
              >
                {imagePreview ? (
                  <div style={{ width: "100%", textAlign: "center" }}>
                    <div style={{ marginBottom: "8px" }}>
                      <img
                        src={imagePreview}
                        alt="Uploaded frame"
                        style={STYLES.imagePreview}
                      />
                    </div>
                    <div style={STYLES.fileName}>{selectedImage?.name}</div>
                  </div>
                ) : (
                  <div style={{ textAlign: "center" }}>
                    <VisibilityIcon style={STYLES.icon} />
                    <div style={STYLES.noFrameText}>No Frame Selected</div>
                    <div style={{ ...STYLES.helperText, marginBottom: "4px" }}>
                      Select a frame from your Figma design or upload an image
                      to analyze
                    </div>
                    <div style={{ ...STYLES.helperText, textAlign: "center" }}>
                      Click or drag image here
                    </div>
                  </div>
                )}
              </div>

              <div style={{ marginTop: "12px" }}>
                <input
                  accept="image/*"
                  type="file"
                  onChange={handleImageUpload}
                  style={{ display: "none" }}
                  id="frame-upload"
                />

                <Button
                  variant="contained"
                  onClick={analyzeAccessibility}
                  disabled={!imagePreview || loading}
                  style={{
                    ...STYLES.analyzeButton,
                    ...(!imagePreview || loading
                      ? STYLES.analyzeButtonDisabled
                      : STYLES.analyzeButtonEnabled),
                  }}
                  onMouseOver={(e) => {
                    if (!e.currentTarget.disabled) {
                      e.currentTarget.style.backgroundColor = "#333";
                      e.currentTarget.style.transform = "translateY(-1px)";
                      e.currentTarget.style.boxShadow =
                        "0 4px 12px rgba(0,0,0,0.15)";
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!e.currentTarget.disabled) {
                      e.currentTarget.style.backgroundColor = "#000";
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "none";
                    }
                  }}
                >
                  {loading ? "Analyzing..." : "Analyze Accessibility"}
                </Button>
              </div>
            </div>
          </div>

          {/* Right Side - Results Area */}
          <div style={{ ...STYLES.card, minHeight: contentHeight }}>
            <div
              style={{
                padding: "16px 16px 0 16px",
                height: "calc(100% - 32px)",
                minHeight: contentHeight,
              }}
            >
              <div style={STYLES.resultsHeader}>
                {analysisResult && (
                  <Button
                    onClick={copyReport}
                    variant="outlined"
                    size="small"
                    style={{
                      ...STYLES.copyButton,
                      ...(copied
                        ? STYLES.copyButtonCopied
                        : STYLES.copyButtonDefault),
                    }}
                    onMouseOver={(e) => {
                      if (!copied) {
                        e.currentTarget.style.backgroundColor = "#e8e8e8";
                        e.currentTarget.style.borderColor = "#ccc";
                      }
                    }}
                    onMouseOut={(e) => {
                      if (!copied) {
                        e.currentTarget.style.backgroundColor = "#f5f5f5";
                        e.currentTarget.style.borderColor = "#ddd";
                      }
                    }}
                  >
                    {copied ? "Copied!" : "Copy Report"}
                  </Button>
                )}
              </div>

              <div style={STYLES.resultsArea}>
                {loading ? (
                  <div style={{ textAlign: "center" }}>
                    <div style={STYLES.loadingText}>
                      Analyzing accessibility...
                    </div>
                  </div>
                ) : analysisResult ? (
                  <div style={STYLES.resultsContainer}>
                    <ReactMarkdown
                      components={{
                        h1: ({ children }) => (
                          <div style={STYLES.markdownComponents.h1}>
                            {children}
                          </div>
                        ),
                        h2: ({ children }) => (
                          <div style={STYLES.markdownComponents.h2}>
                            {children}
                          </div>
                        ),
                        p: ({ children }) => (
                          <div style={STYLES.markdownComponents.p}>
                            {children}
                          </div>
                        ),
                        ul: ({ children }) => (
                          <ul style={STYLES.markdownComponents.ul}>
                            {children}
                          </ul>
                        ),
                        li: ({ children }) => (
                          <li style={STYLES.markdownComponents.li}>
                            {children}
                          </li>
                        ),
                        code: ({ children }) => (
                          <code style={STYLES.markdownComponents.code}>
                            {children}
                          </code>
                        ),
                      }}
                    >
                      {analysisResult}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <div
                    style={{
                      textAlign: "center",
                      paddingLeft: "16px",
                      paddingRight: "16px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      height: "100%",
                    }}
                  >
                    <div style={STYLES.readyText}>Ready to Analyze</div>
                    <div style={STYLES.readySubtext}>
                      Select a frame or upload an image, then click "Analyze
                      Accessibility" to see the focus order and screen reader
                      announcements.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
