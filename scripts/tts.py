#!/usr/bin/env python3
"""
Natural TTS using Microsoft Edge Neural Voices
Voices: en-IN-NeerjaNeural (Indian English), hi-IN-SwaraNeural (Hindi)
"""

import sys
import asyncio
import edge_tts
import re
import tempfile
import os

# Natural Indian voices
VOICES = {
    'en': 'en-IN-NeerjaNeural',      # Indian English female - very natural
    'en-in': 'en-IN-NeerjaNeural',
    'hi': 'hi-IN-SwaraNeural',       # Hindi female - very natural
    'ta': 'ta-IN-PallaviNeural',     # Tamil
    'te': 'te-IN-ShrutiNeural',      # Telugu
    'bn': 'bn-IN-TanishaaNeural',    # Bengali
    'gu': 'gu-IN-DhwaniNeural',      # Gujarati
    'mr': 'mr-IN-AarohiNeural',      # Marathi
    'kn': 'kn-IN-SapnaNeural',       # Kannada
    'ml': 'ml-IN-SobhanaNeural',     # Malayalam
}

def detect_language(text: str) -> str:
    """Detect language from text"""
    # Hindi/Devanagari
    if re.search(r'[\u0900-\u097F]', text):
        return 'hi'

    # Tamil
    if re.search(r'[\u0B80-\u0BFF]', text):
        return 'ta'

    # Telugu
    if re.search(r'[\u0C00-\u0C7F]', text):
        return 'te'

    # Bengali
    if re.search(r'[\u0980-\u09FF]', text):
        return 'bn'

    # Gujarati
    if re.search(r'[\u0A80-\u0AFF]', text):
        return 'gu'

    # Kannada
    if re.search(r'[\u0C80-\u0CFF]', text):
        return 'kn'

    # Malayalam
    if re.search(r'[\u0D00-\u0D7F]', text):
        return 'ml'

    # Hinglish detection
    hinglish_words = [
        'kya', 'hai', 'hain', 'kaise', 'kaisa', 'kahan', 'kab', 'kyun',
        'aap', 'tum', 'mujhe', 'mera', 'meri', 'humara',
        'haan', 'nahi', 'nhi', 'theek', 'accha', 'acha', 'bahut',
        'karo', 'karna', 'karenge', 'kar', 'kiya',
        'bolo', 'bata', 'batao', 'bataiye', 'bol', 'baat',
        'dekho', 'dekh', 'jao', 'jana', 'gaya', 'gayi',
        'aao', 'aana', 'aaya', 'chahiye', 'chahte',
        'hoga', 'hogi', 'hua', 'hui', 'raha', 'rahi',
        'wala', 'wali', 'abhi', 'yahan', 'wahan',
        'lekin', 'par', 'aur', 'ya', 'ki', 'ke', 'ka', 'se', 'ko', 'me',
        'namaste', 'dhanyawad', 'shukriya', 'ji', 'bhai', 'didi',
        'subah', 'dopahar', 'shaam', 'raat', 'madad', 'kaam',
    ]

    words = text.lower().split()
    hinglish_count = sum(1 for w in words if any(hw in w for hw in hinglish_words))

    if len(words) > 0 and hinglish_count / len(words) > 0.15:
        return 'hi'

    return 'en-in'

def clean_text(text: str) -> str:
    """Clean text for TTS"""
    # Remove markdown
    text = re.sub(r'```[\s\S]*?```', '', text)
    text = re.sub(r'`([^`]+)`', r'\1', text)
    text = re.sub(r'\*\*([^*]+)\*\*', r'\1', text)
    text = re.sub(r'\*([^*]+)\*', r'\1', text)
    text = re.sub(r'#{1,6}\s', '', text)
    text = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', text)
    text = re.sub(r'[<>]', '', text)
    text = re.sub(r'\n+', '. ', text)
    text = re.sub(r'\s+', ' ', text)
    return text.strip()[:500]

async def generate_tts(text: str, output_path: str, lang: str = None):
    """Generate TTS audio file"""
    clean = clean_text(text)
    if not clean:
        return False

    # Detect language if not specified
    if not lang:
        lang = detect_language(clean)

    voice = VOICES.get(lang, VOICES['en-in'])

    # Generate audio
    communicate = edge_tts.Communicate(clean, voice)
    await communicate.save(output_path)
    return True

async def main():
    if len(sys.argv) < 3:
        print("Usage: tts.py <text> <output_path> [lang]", file=sys.stderr)
        sys.exit(1)

    text = sys.argv[1]
    output_path = sys.argv[2]
    lang = sys.argv[3] if len(sys.argv) > 3 else None

    success = await generate_tts(text, output_path, lang)
    if success:
        print(output_path)
    else:
        sys.exit(1)

if __name__ == '__main__':
    asyncio.run(main())
