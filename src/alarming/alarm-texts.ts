// Port of Alarming/S7CommPlusAlarmTexts.cs. LGPL-3.0-or-later.
import { requireClrReference } from '../internal/clr-reference.js';
import { EOL } from 'node:os';
import type { ValueBlobSparseArray } from '../core/blob-values.js';
import type { S7CommPlusAlarmAssociatedValues } from './alarm-associated-values.js';
import { S7CommPlusAlarmTextFormatter } from './alarm-text-formatter.js';
import { decodeText } from '../internal/text-encoding.js';

type TextListResolver = (name: string, value: bigint, languageId: number) => string | null;
const textFields = ['infotext', 'alarmText', 'additionalText1', 'additionalText2', 'additionalText3', 'additionalText4', 'additionalText5', 'additionalText6', 'additionalText7', 'additionalText8', 'additionalText9'] as const;
export class S7CommPlusAlarmTexts {
  languageId = 0;
  infotext = '';
  alarmText = '';
  additionalText1 = '';
  additionalText2 = '';
  additionalText3 = '';
  additionalText4 = '';
  additionalText5 = '';
  additionalText6 = '';
  additionalText7 = '';
  additionalText8 = '';
  additionalText9 = '';
  unknownValue1 = 0;
  unknownValue2 = 0;
  static addInvariantTranslations(texts: Map<number, S7CommPlusAlarmTexts>, languages: Iterable<number>): void {
    const template = texts.get(127) ?? texts.get(0);
    if (!template) return;
    for (const languageId of languages) {
      if (languageId <= 0 || texts.has(languageId)) continue;
      texts.set(languageId, Object.assign(new S7CommPlusAlarmTexts(), template, { languageId }));
    }
  }
  static fromNotificationBlob(blob: ValueBlobSparseArray, languageId: number): S7CommPlusAlarmTexts {
    const languages = this.fromNotificationBlobAllLanguages(blob);
    const found = languages.get(languageId); if (found) return found;
    const result = new S7CommPlusAlarmTexts(); result.languageId = languageId; return result;
  }
  static fromNotificationBlobAllLanguages(blob: ValueBlobSparseArray): Map<number, S7CommPlusAlarmTexts> {
    const textsByLanguage = new Map<number, S7CommPlusAlarmTexts>();
    for (const [key, entry] of requireClrReference(blob.getValue())) {
      const text = decodeText(requireClrReference(entry.value), 'utf-8'), lcid = key >>> 16, textid = key & 0xffff;
      let at = textsByLanguage.get(lcid);
      if (!at) { at = new S7CommPlusAlarmTexts(); at.languageId = lcid; textsByLanguage.set(lcid, at); }
      if (textid >= 1 && textid <= 11) at[textFields[textid - 1]] = text;
    }
    return textsByLanguage;
  }
  applyAssociatedValues(associatedValues: S7CommPlusAlarmAssociatedValues | null, textListResolver: TextListResolver | null = null): void {
    for (const field of textFields) this[field] = this.formatText(this[field], associatedValues, textListResolver);
  }
  private formatText(text: string, associatedValues: S7CommPlusAlarmAssociatedValues | null, textListResolver: TextListResolver | null = null): string {
    return S7CommPlusAlarmTextFormatter.format(text, associatedValues, this.languageId, textListResolver).replaceAll('\\n', EOL);
  }
  toString(): string {
    let text = `<S7CommPlusAlarmTexts LanguageId="${this.languageId}">${EOL}`;
    for (const field of textFields) {
      const name = field[0].toUpperCase() + field.slice(1);
      text += `<${name}>${this[field].toString()}</${name}>${EOL}`;
    }
    return text + '</S7CommPlusAlarmTexts>' + EOL;
  }
  static firstOrEmpty(textsByLanguage: Map<number, S7CommPlusAlarmTexts> | null): S7CommPlusAlarmTexts {
    if (textsByLanguage === null || textsByLanguage.size === 0) return new S7CommPlusAlarmTexts();
    const id = [...textsByLanguage.keys()].sort((a, b) => a - b)[0];
    return textsByLanguage.get(id)!;
  }
}
