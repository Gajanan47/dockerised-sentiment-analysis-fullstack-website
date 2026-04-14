from flask import Flask, request, jsonify
from textblob import TextBlob
from wordcloud import WordCloud
import nltk
from nltk.corpus import stopwords
from collections import Counter
import re
from sumy.parsers.plaintext import PlaintextParser
from sumy.nlp.tokenizers import Tokenizer
from sumy.summarizers.lsa import LsaSummarizer
from sumy.nlp.stemmers import Stemmer
from sumy.utils import get_stop_words

app = Flask(__name__)

# ---------------- YOUR ORIGINAL FUNCTIONS ---------------- #

def get_sentiment(text):
    analysis = TextBlob(text)
    if analysis.sentiment.polarity > 0:
        return 'Positive'
    elif analysis.sentiment.polarity < 0:
        return 'Negative'
    else:
        return 'Neutral'


def get_summary(text, language="english", sentence_count=3):
    parser = PlaintextParser.from_string(text, Tokenizer(language))
    stemmer = Stemmer(language)
    summarizer = LsaSummarizer(stemmer)
    summarizer.stop_words = get_stop_words(language)
    
    summary_sentences = summarizer(parser.document, sentence_count)
    summary = " ".join([str(sentence) for sentence in summary_sentences])
    return summary


def generate_word_cloud(text):
    stop_words = set(stopwords.words('english'))
    words = re.findall(r'\b\w+\b', text.lower())
    filtered_words = [word for word in words if word not in stop_words and len(word) > 2]
    
    word_freq = Counter(filtered_words)
    return dict(word_freq.most_common(20))


# ---------------- API ENDPOINT ---------------- #

@app.route('/analyze', methods=['POST'])
def analyze():
    try:
        data = request.get_json()
        text = data.get("text", "")

        if not text:
            return jsonify({"error": "No text provided"}), 400

        sentiment_result = get_sentiment(text)
        summary_result = get_summary(text)
        word_cloud_keywords = generate_word_cloud(text)

        return jsonify({
            'sentiment': sentiment_result,
            'summary': summary_result,
            'keywords': word_cloud_keywords
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ---------------- RUN SERVER ---------------- #

if __name__ == '__main__':
    nltk.download('stopwords')
    nltk.download('punkt')

    import textblob.download_corpora
    textblob.download_corpora.download_all()

    app.run(host='0.0.0.0', port=5001)