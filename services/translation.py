import os
import json
import logging
from deep_translator import GoogleTranslator
from typing import Dict, Union, Any

logger = logging.getLogger(__name__)

class TranslationService:
    def __init__(self):
        # We don't necessarily need the API key for deep-translator/GoogleTranslator,
        # but we keep it indexed for potential future provider switches.
        self.api_key = os.getenv("GOOGLE_TRANSLATE_API_KEY")

    def translate_text(self, text: str, target_language: str = "fr") -> str:
        """
        Translates text to the target language via deep-translator (Google provider).
        Failsafe: Returns original text if translation fails.
        """
        if not text:
            return ""
        
        # Aggressive cleanup of any legacy markers
        text = text.replace("[Translated to fr] ", "").replace("[Translated to fr]", "").strip()
        
        # If the text LOOKS like it's already JSON, do NOT translate it as a string
        if text.startswith('{') and text.endswith('}'):
            try:
                parsed = json.loads(text)
                if isinstance(parsed, dict):
                    return text 
            except:
                pass

        try:
            # Map target languages if necessary (deep-translator uses standard codes)
            target = "fr" if target_language == "fr" else "en"
            source = "en" if target == "fr" else "fr"
            
            translated = GoogleTranslator(source=source, target=target).translate(text)
            return translated if translated else text
        except Exception as e:
            logger.error(f"Translation error with deep-translator: {e}")
            return text

    def create_multilang_field(self, input_val: Any, source_lang: str = "en") -> Dict[str, str]:
        """
        Creates a JSONB-compatible dictionary with translations.
        Prevents double-encoding and nested JSON structures.
        """
        if input_val is None:
            return {"en": "", "fr": ""}

        # 1. Handle actual dictionaries
        if isinstance(input_val, dict):
            # Extract content, ensuring we don't have double-encoded strings inside
            en_val = str(input_val.get("en", ""))
            fr_val = str(input_val.get("fr", ""))
            
            # Recurse once if the values themselves look like encoded JSON strings
            # to break any existing nesting chains
            if en_val.startswith('{') and en_val.endswith('}'):
                try:
                    p = json.loads(en_val)
                    if isinstance(p, dict) and "en" in p:
                        return self.create_multilang_field(p, "en")
                except: pass
            
            if fr_val.startswith('{') and fr_val.endswith('}'):
                try:
                    p = json.loads(fr_val)
                    if isinstance(p, dict) and "fr" in p:
                        return self.create_multilang_field(p, "fr")
                except: pass

            res = {
                "en": en_val.replace("[Translated to fr] ", "").replace("[Translated to fr]", "").strip(),
                "fr": fr_val.replace("[Translated to fr] ", "").replace("[Translated to fr]", "").strip()
            }
            
            # Auto-fill missing translations ONLY if one is actually missing.
            # If both are present (even if identical), we trust the caller and skip the API.
            if res["en"] and not res["fr"]:
                try:
                    # Input is identical, so we don't know the actual source language
                    # Use auto-detection to reconstruct both EN and FR properly
                    source_str = res["en"]
                    res["en"] = GoogleTranslator(source='auto', target='en').translate(source_str)
                    res["fr"] = GoogleTranslator(source='auto', target='fr').translate(source_str)
                except Exception as e:
                    logger.error(f"Auto-translation error on dict: {e}")
            elif not res["en"] and res["fr"]:
                try:
                    res["en"] = GoogleTranslator(source='auto', target='en').translate(res["fr"])
                except Exception as e:
                    logger.error(f"Auto-translation error on dict fr-fallback: {e}")
                    res["en"] = res["fr"]
                
            return res

        # 2. Handle string inputs (including JSON-encoded strings)
        if isinstance(input_val, str):
            trimmed = input_val.strip()
            # Remove any prefix marker if it exists outside the JSON
            trimmed = trimmed.replace("[Translated to fr] ", "").replace("[Translated to fr]", "").strip()

            # Detect and unpack JSON strings (recursion protection)
            if trimmed.startswith('{') and trimmed.endswith('}'):
                try:
                    parsed = json.loads(trimmed)
                    if isinstance(parsed, dict) and ("en" in parsed or "fr" in parsed):
                        # Break nested JSON by calling again with the DICT
                        return self.create_multilang_field(parsed, source_lang)
                except:
                    pass
            
            # Pure string processing
            clean_text = trimmed
            
            try:
                en_val = GoogleTranslator(source='auto', target='en').translate(clean_text)
                fr_val = GoogleTranslator(source='auto', target='fr').translate(clean_text)
                
                return {
                    "en": en_val if en_val else clean_text,
                    "fr": fr_val if fr_val else clean_text
                }
            except Exception as e:
                logger.error(f"Auto-translation error: {e}")
                return {
                    "en": clean_text,
                    "fr": clean_text
                }

        # 3. Fallback for unexpected types
        return {"en": str(input_val), "fr": str(input_val)}

# Global instance
translation_service = TranslationService()
