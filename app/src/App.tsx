import { useEffect, useState } from 'react'
import { MessageProcessor, type ActionPayload } from '@a2ui/web_core'
import { basicCatalog } from '@a2ui/web_core/catalogs/basic/v1'
import { A2uiSurface, type ReactCatalogComponent } from '@a2ui/react'
import { Banner } from '@astryxdesign/core/Banner'
import { CodeBlock } from '@astryxdesign/core/CodeBlock'
import { Heading } from '@astryxdesign/core/Heading'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import { astryxCatalog } from './a2ui/astryxCatalog'
import { sampleAgentMessages } from './a2ui/sampleMessages'

export default function App() {
  const [lastAction, setLastAction] = useState<ActionPayload | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [processor] = useState(() => {
    // The second argument receives user actions; later this posts them to the agent.
    // Astryx catalog first (preferred); the basic catalog stays available as a fallback.
    const p = new MessageProcessor<ReactCatalogComponent>([astryxCatalog, basicCatalog], (action) =>
      setLastAction(action),
    )
    // Agent output is untrusted: a message that fails validation must not crash the page.
    try {
      p.processMessages(sampleAgentMessages)
    } catch (e) {
      setTimeout(() => setError(e instanceof Error ? e.message : String(e)))
    }
    return p
  })

  const [surfaces, setSurfaces] = useState(() => Array.from(processor.model.surfacesMap.values()))
  useEffect(() => {
    const sync = () => setSurfaces(Array.from(processor.model.surfacesMap.values()))
    const created = processor.onSurfaceCreated(sync)
    const deleted = processor.onSurfaceDeleted(sync)
    return () => {
      created.unsubscribe()
      deleted.unsubscribe()
    }
  }, [processor])

  // Host shell is Astryx; the agent-driven area inside is still the A2UI basic catalog.
  return (
    <VStack as="main" gap={4} padding={6} maxWidth={640}>
      <Heading level={1}>Astryx × A2UI</Heading>
      <Text type="supporting">The card below is A2UI agent JSON, rendered through the Astryx catalog.</Text>
      {error && <Banner status="error" title="A2UI message rejected" description={error} />}
      {surfaces.length === 0 && <Text>Waiting for agent...</Text>}
      {surfaces.map((surface) => (
        <A2uiSurface key={surface.id} surface={surface} />
      ))}
      <Heading level={2}>Last action sent to agent</Heading>
      <CodeBlock
        language="json"
        title="action"
        code={lastAction ? JSON.stringify(lastAction, null, 2) : '// none yet'}
      />
    </VStack>
  )
}
