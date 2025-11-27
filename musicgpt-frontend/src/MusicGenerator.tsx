import { useEffect, useState } from "react";
import { createMusic, getMusic } from "./api/music";
import type { MusicStatus } from "./api/music";


export const MusicGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState("");
  const [musicStyle, setMusicStyle] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [instrumental, setInstrumental] = useState(false);
  const [vocalOnly, setVocalOnly] = useState(false);

  const [taskId, setTaskId] = useState<string | null>(null);
  const [status, setStatus] = useState<MusicStatus | "IDLE">("IDLE");
  const [statusMsg, setStatusMsg] = useState<string | undefined>();
  const [audioUrl, setAudioUrl] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setError(null);
    setAudioUrl(undefined);
    setStatus("PENDING");
    try {
      const resp = await createMusic({
        prompt: prompt || undefined,
        music_style: musicStyle || undefined,
        lyrics: lyrics || undefined,
        make_instrumental: instrumental,
        vocal_only: vocalOnly,
      });
      setTaskId(resp.taskId);
    } catch (e: any) {
      setStatus("IDLE");
      setError(e.message ?? "Error creating music");
    }
  };

  // Polling
  useEffect(() => {
    if (!taskId || status === "COMPLETED" || status === "FAILED") return;
    if (status === "IDLE") return;

const interval = setInterval(async () => {
  try {
    const s = await getMusic(taskId);
    setStatus(s.status);
    setStatusMsg(s.status_msg);

    // 👇 si está COMPLETED, intentamos guardar el audio aunque venga raro
    if (s.status === "COMPLETED") {
      if (s.audio_url) {
        setAudioUrl(s.audio_url);
      }
      clearInterval(interval);
    }

    if (s.status === "FAILED") {
      setError(s.status_msg ?? "Generation failed");
      clearInterval(interval);
    }
  } catch (e: any) {
    console.error(e);
    setError(e.message ?? "Error polling status");
    clearInterval(interval);
  }
}, 5000);


    return () => clearInterval(interval);
  }, [taskId, status]);

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: 24, fontFamily: "sans-serif" }}>
      <h1>MusicGPT – Demo</h1>
      <p>Generate a song from a prompt, style or lyrics.</p>

      <label>
        <b>Prompt</b> (e.g. “epic orchestral track about victory”)
        <textarea
          style={{ width: "100%", minHeight: 70, marginTop: 4, marginBottom: 12 }}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
      </label>

      <label>
        <b>Music style</b> (e.g. “80s synthwave with female vocals”)
        <input
          style={{ width: "100%", marginTop: 4, marginBottom: 12 }}
          value={musicStyle}
          onChange={(e) => setMusicStyle(e.target.value)}
        />
      </label>

      <label>
        <b>Lyrics</b>
        <textarea
          style={{ width: "100%", minHeight: 70, marginTop: 4, marginBottom: 12 }}
          value={lyrics}
          onChange={(e) => setLyrics(e.target.value)}
        />
      </label>

      <div style={{ marginBottom: 12 }}>
        <label style={{ marginRight: 16 }}>
          <input
            type="checkbox"
            checked={instrumental}
            onChange={(e) => setInstrumental(e.target.checked)}
          />{" "}
          Instrumental only
        </label>
        <label>
          <input
            type="checkbox"
            checked={vocalOnly}
            onChange={(e) => setVocalOnly(e.target.checked)}
          />{" "}
          Vocal only
        </label>
      </div>

      <button onClick={handleGenerate} disabled={status === "PENDING" || status === "RUNNING"}>
        {status === "PENDING" || status === "RUNNING" ? "Generating…" : "Generate"}
      </button>

      {taskId && (
        <p style={{ marginTop: 10, fontSize: 13 }}>
          Task ID: <code>{taskId}</code>
        </p>
      )}

      {status !== "IDLE" && (
        <p style={{ marginTop: 10 }}>
          <b>Status:</b> {status} {statusMsg ? `– ${statusMsg}` : ""}
        </p>
      )}

      {error && (
        <p style={{ marginTop: 10, color: "red" }}>
          <b>Error:</b> {error}
        </p>
      )}

      {audioUrl && (
        <div style={{ marginTop: 20 }}>
          <h2>Your song</h2>
          <audio controls src={audioUrl} style={{ width: "100%" }} />
          <p>
            <a href={audioUrl} target="_blank" rel="noreferrer">
        Open audio in new tab
      </a>{" "}
      |{" "}
      <a href={audioUrl} download>
        Download audio
      </a>
          </p>
        </div>
      )}
    </div>
  );
};
