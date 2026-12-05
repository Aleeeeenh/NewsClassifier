
import { useState } from "react";
import {
  Newspaper,
  Sparkles,
  Send,
  Trophy,
  Cpu,
  BriefcaseBusiness,
  GraduationCap,
  Film,
  RotateCcw,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import "./App.css";

const API_URL = "http://127.0.0.1:5000";

const samples = [
  {
    category: "Sports",
    text: "India defeated Australia in an exciting cricket match to win the championship.",
  },
  {
    category: "Technology",
    text: "Artificial intelligence is transforming the technology industry with new machine learning innovations.",
  },
  {
    category: "Business",
    text: "The stock market recorded significant growth as major companies reported higher profits.",
  },
  {
    category: "Entertainment",
    text: "The latest movie became a box office hit with outstanding performances from its actors.",
  },
  {
    category: "Education",
    text: "Universities are introducing new courses to improve students' technical and professional skills.",
  },
];

const categoryIcons = {
  Sports: Trophy,
  Technology: Cpu,
  Business: BriefcaseBusiness,
  Education: GraduationCap,
  Entertainment: Film,
};

function App() {
  const [newsText, setNewsText] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePredict = async () => {
    if (!newsText.trim()) {
      setError("Please enter some news text first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: newsText }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Prediction failed.");
      }

      setResult(data);

      setHistory((previous) => [
        {
          text: newsText,
          category: data.predicted_category,
          time: new Date().toLocaleTimeString(),
        },
        ...previous,
      ].slice(0, 5));

    } catch (err) {
      setError(
        "Unable to connect to the backend. Make sure Flask is running on port 5000."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setNewsText("");
    setResult(null);
    setError("");
  };

  const selectSample = (sample) => {
    setNewsText(sample.text);
    setResult(null);
    setError("");
  };

  const ResultIcon = result
    ? categoryIcons[result.predicted_category] || Newspaper
    : Newspaper;

  return (
    <div className="app">
      <nav className="navbar">
        <div className="brand">
          <div className="brand-icon">
            <Newspaper size={23} />
          </div>
          <span>News<span className="brand-highlight">Lens</span></span>
        </div>

        <div className="nav-status">
          <span className="status-dot"></span>
          ML Model Connected
        </div>
      </nav>

      <main className="container">
        <section className="hero">
          <div className="hero-tag">
            <Sparkles size={15} />
            MACHINE LEARNING POWERED
          </div>

          <h1>
            Understand the news.
            <br />
            <span>Discover its category.</span>
          </h1>

          <p>
            Paste any news article and let our AI-powered
            classification model identify its category instantly.
          </p>
        </section>

        <section className="workspace">
          <div className="input-card">
            <div className="section-heading">
              <div>
                <h2>News Article</h2>
                <p>Enter or paste your news content below.</p>
              </div>
              <span className="input-label">TEXT INPUT</span>
            </div>

            <textarea
              value={newsText}
              onChange={(e) => setNewsText(e.target.value)}
              placeholder="Paste your news article here..."
              rows={8}
            />

            <div className="input-footer">
              <span>{newsText.length} characters</span>
              <button className="clear-btn" onClick={handleClear}>
                <RotateCcw size={14} />
                Clear
              </button>
            </div>

            {error && (
              <div className="error-message">
                <AlertCircle size={17} />
                {error}
              </div>
            )}

            <button
              className="predict-btn"
              onClick={handlePredict}
              disabled={loading}
            >
              {loading ? (
                "Analyzing news..."
              ) : (
                <>
                  <Sparkles size={18} />
                  Predict Category
                  <Send size={16} />
                </>
              )}
            </button>

            <div className="samples">
              <span>TRY SAMPLE NEWS</span>
              <div className="sample-buttons">
                {samples.map((sample) => (
                  <button
                    key={sample.category}
                    onClick={() => selectSample(sample)}
                  >
                    {sample.category}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="result-card">
            <div className="section-heading">
              <div>
                <h2>Classification Result</h2>
                <p>Your prediction will appear here.</p>
              </div>
              <Sparkles size={20} className="result-sparkle" />
            </div>

            {!result ? (
              <div className="empty-result">
                <div className="empty-icon">
                  <Newspaper size={35} />
                </div>
                <h3>Waiting for your news</h3>
                <p>
                  Enter an article and click Predict Category
                  to see the classification result.
                </p>
              </div>
            ) : (
              <div className="result-content">
                <div className="prediction-label">
                  <CheckCircle2 size={16} />
                  PREDICTED CATEGORY
                </div>

                <div className="prediction-category">
                  <div className="category-icon">
                    <ResultIcon size={30} />
                  </div>
                  <h3>{result.predicted_category}</h3>
                </div>

                <div className="probability-heading">
                  <h3>Category Probabilities</h3>
                  <span>MODEL CONFIDENCE SCORES</span>
                </div>

                {Object.entries(result.probabilities)
                  .sort((a, b) => b[1] - a[1])
                  .map(([category, probability]) => (
                    <div className="probability-item" key={category}>
                      <div className="probability-info">
                        <span>{category}</span>
                        <strong>{probability.toFixed(2)}%</strong>
                      </div>
                      <div className="progress-track">
                        <div
                          className={`progress-fill ${
                            category === result.predicted_category
                              ? "active-fill"
                              : ""
                          }`}
                          style={{ width: `${probability}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </section>

        <section className="history-card">
          <div className="history-heading">
            <div>
              <h2>Recent Predictions</h2>
              <p>Your latest classification results.</p>
            </div>
            <Clock size={20} />
          </div>

          {history.length === 0 ? (
            <p className="history-empty">
              No predictions yet. Try classifying your first news article!
            </p>
          ) : (
            history.map((item, index) => (
              <div className="history-item" key={`${item.time}-${index}`}>
                <div className="history-news">
                  <strong>{item.category}</strong>
                  <p>{item.text}</p>
                </div>
                <span>{item.time}</span>
              </div>
            ))
          )}
        </section>

        <footer>
          <p>NewsLens · Powered by Machine Learning</p>
          <span>TF-IDF + Multinomial Naive Bayes</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
