"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setLanguage = setLanguage;
exports.getLanguage = getLanguage;
exports.t = t;
const pt_json_1 = __importDefault(require("../resources/pt.json"));
const en_json_1 = __importDefault(require("../resources/en.json"));
const translations = {
    pt: pt_json_1.default,
    en: en_json_1.default,
};
let currentLanguage = 'pt';
function setLanguage(language) {
    currentLanguage = language;
}
function getLanguage() {
    return currentLanguage;
}
function t(key) {
    const keys = key.split('.');
    let value = translations[currentLanguage];
    for (const k of keys) {
        if (typeof value === 'object' &&
            value !== null &&
            k in value) {
            value = value[k];
        }
        else {
            return key;
        }
    }
    return typeof value === 'string' ? value : key;
}
