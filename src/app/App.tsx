import { useMemo, useState } from 'react'
import { ConverterCard } from '../components/ConverterCard'
import { DictionaryManager } from '../components/DictionaryManager'
import { ExampleChips } from '../components/ExampleChips'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { HistoryPanel } from '../components/HistoryPanel'
import seedExamples from '../data/seedExamples.json'
import { convertText } from '../engine/convert'
import type {
  CustomDictionaryState,
  GenderPreference,
  HistoryItem,
  LanguageType,
  OutputMode,
  OutputStyle,
} from '../engine/types'
import { useConversionHistory } from '../hooks/useConversionHistory'
import { useCustomDictionary } from '../hooks/useCustomDictionary'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { copyTextToClipboard } from '../utils/clipboard'
import { downloadTextFile } from '../utils/download'
import { createId } from '../utils/ids'

interface PreferencesState {
  manualSource: LanguageType | 'unknown'
  outputMode: OutputMode
  style: OutputStyle
  gender: GenderPreference
  showDetectedLanguage: boolean
  showNormalizedInput: boolean
  showIntermediateRoman: boolean
  showConfidenceSummary: boolean
  strictPhraseFirst: boolean
  preferCustomDictionary: boolean
}

const DEFAULT_PREFERENCES: PreferencesState = {
  manualSource: 'unknown',
  outputMode: 'hinglish',
  style: 'natural',
  gender: 'neutral',
  showDetectedLanguage: true,
  showNormalizedInput: true,
  showIntermediateRoman: true,
  showConfidenceSummary: true,
  strictPhraseFirst: false,
  preferCustomDictionary: true,
}

export function App() {
  const [preferences, setPreferences] = useLocalStorage<PreferencesState>(
    'wbtranslate.preferences',
    DEFAULT_PREFERENCES,
    { version: 1 },
  )
  const [input, setInput] = useState(seedExamples[0] ?? '')
  const { history, addHistoryItem, deleteHistoryItem, clearHistory } = useConversionHistory()
  const {
    state: customDictionary,
    bundle: customBundle,
    upsertEntry,
    deleteEntry,
    importDictionary,
    exportDictionary,
    resetDictionary,
  } = useCustomDictionary()

  const conversionOptions = useMemo(
    () => ({
      sourceLanguage:
        preferences.manualSource === 'unknown' ? undefined : preferences.manualSource,
      outputMode: preferences.outputMode,
      style: preferences.style,
      gender: preferences.gender,
      showIntermediate: preferences.showIntermediateRoman,
      strictPhraseFirst: preferences.strictPhraseFirst,
      preferCustomDictionary: preferences.preferCustomDictionary,
      customDictionary: customBundle,
    }),
    [customBundle, preferences],
  )

  const result = useMemo(
    () => (input.trim() ? convertText(input, conversionOptions) : null),
    [conversionOptions, input],
  )

  const updatePreference = <K extends keyof PreferencesState>(
    key: K,
    value: PreferencesState[K],
  ) => {
    setPreferences((current) => ({
      ...current,
      [key]: value,
    }))
  }

  const toggleAdvanced = (
    key:
      | 'showDetectedLanguage'
      | 'showNormalizedInput'
      | 'showIntermediateRoman'
      | 'showConfidenceSummary'
      | 'strictPhraseFirst'
      | 'preferCustomDictionary',
  ) => {
    updatePreference(key, !preferences[key])
  }

  const saveCurrentConversionToHistory = () => {
    if (!input.trim() || !result?.output.trim()) {
      return
    }

    const sourceLanguage =
      preferences.manualSource === 'unknown'
        ? result.detectedLanguage.language
        : preferences.manualSource

    addHistoryItem({
      id: createId('history'),
      timestamp: new Date().toISOString(),
      input,
      output: result.output,
      sourceLanguage,
      outputMode: preferences.outputMode,
    })
  }

  const handleSwap = () => {
    if (!result?.output.trim()) {
      return
    }

    const nextSource = preferences.outputMode === 'hinglish' ? 'hinglish' : 'roman_bengali'
    const nextOutputMode = nextSource === 'hinglish' ? 'roman_bengali' : 'hinglish'

    setInput(result.output)
    setPreferences((current) => ({
      ...current,
      manualSource: nextSource,
      outputMode: nextOutputMode,
    }))
  }

  const handleClear = () => {
    setInput('')
  }

  const handleCopyOutput = async () => {
    await copyTextToClipboard(result?.output ?? '')
  }

  const handleDownloadOutput = () => {
    if (!result?.output) {
      return
    }

    downloadTextFile(result.output, 'converted-text.txt')
  }

  const handleReuseHistory = (item: HistoryItem) => {
    setInput(item.input)
    setPreferences((current) => ({
      ...current,
      manualSource: item.sourceLanguage,
      outputMode: item.outputMode,
    }))
  }

  const handleExampleSelect = (example: string) => {
    setInput(example)
  }

  return (
    <div className="app-shell">
      <main className="app-page">
        <Header />

        <ConverterCard
          input={input}
          onInputChange={setInput}
          manualSource={preferences.manualSource}
          onManualSourceChange={(value) => updatePreference('manualSource', value)}
          outputMode={preferences.outputMode}
          onOutputModeChange={(value) => updatePreference('outputMode', value)}
          style={preferences.style}
          onStyleChange={(value) => updatePreference('style', value)}
          gender={preferences.gender}
          onGenderChange={(value) => updatePreference('gender', value)}
          result={result}
          onConvert={saveCurrentConversionToHistory}
          onSwap={handleSwap}
          onClear={handleClear}
          onCopyOutput={handleCopyOutput}
          onDownloadOutput={handleDownloadOutput}
          showDetectedLanguage={preferences.showDetectedLanguage}
          showNormalizedInput={preferences.showNormalizedInput}
          showIntermediateRoman={preferences.showIntermediateRoman}
          showConfidenceSummary={preferences.showConfidenceSummary}
          strictPhraseFirst={preferences.strictPhraseFirst}
          preferCustomDictionary={preferences.preferCustomDictionary}
          onToggleAdvanced={toggleAdvanced}
        />

        <HistoryPanel
          history={history}
          onReuse={handleReuseHistory}
          onDelete={deleteHistoryItem}
          onClear={clearHistory}
        />

        <DictionaryManager
          state={customDictionary as CustomDictionaryState}
          onSave={upsertEntry}
          onDelete={deleteEntry}
          onImport={importDictionary}
          onExport={exportDictionary}
          onReset={resetDictionary}
        />

        <ExampleChips examples={seedExamples} onSelect={handleExampleSelect} />

        <Footer />
      </main>
    </div>
  )
}
