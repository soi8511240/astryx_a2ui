import { ASTRYX_CATALOG_ID } from './astryxCatalog'

// Hardcoded A2UI v1.0 messages standing in for an agent.
// Later these will arrive from the agent over SSE/WebSocket/A2A.
export const sampleAgentMessages = [
  {
    version: '1.0' as const,
    createSurface: { surfaceId: 'demo', catalogId: ASTRYX_CATALOG_ID },
  },
  {
    version: '1.0' as const,
    updateComponents: {
      surfaceId: 'demo',
      components: [
        { id: 'root', component: 'Card', child: 'body' },
        { id: 'body', component: 'Column', gap: 'md', children: ['header', 'desc', 'emailField', 'divider', 'actions'] },
        { id: 'header', component: 'Row', justify: 'between', children: ['title', 'status'] },
        { id: 'title', component: 'Heading', level: 2, text: { '@path': '/title' } },
        { id: 'status', component: 'Badge', label: 'Beta', variant: 'info' },
        { id: 'desc', component: 'Text', type: 'supporting', text: { '@path': '/body' } },
        {
          id: 'emailField',
          component: 'TextField',
          label: 'Work email',
          inputType: 'email',
          isRequired: true,
          placeholder: 'name@company.com',
          value: { '@path': '/form/email' },
          '@checks': [
            {
              condition: { '@call': 'email', args: { value: { '@path': '/form/email' } } },
              message: 'Enter a valid email address.',
            },
          ],
        },
        { id: 'divider', component: 'Divider' },
        { id: 'actions', component: 'Row', justify: 'end', children: ['cancel', 'submit'] },
        { id: 'cancel', component: 'Button', label: 'Cancel', variant: 'ghost', action: { event: { name: 'cancel' } } },
        {
          id: 'submit',
          component: 'Button',
          label: 'Request access',
          variant: 'primary',
          // Disabled until the email passes, using the same check as the field.
          '@checks': [{ condition: { '@call': 'email', args: { value: { '@path': '/form/email' } } } }],
          action: { event: { name: 'request_access', context: { email: { '@path': '/form/email' } } } },
        },
      ],
    },
  },
  {
    version: '1.0' as const,
    updateDataModel: {
      surfaceId: 'demo',
      path: '/',
      value: {
        title: 'Request early access',
        body: 'This card was sent as A2UI JSON and drawn with Astryx components from the custom catalog.',
        form: { email: '' },
      },
    },
  },
]
