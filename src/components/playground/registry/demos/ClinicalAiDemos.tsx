import * as React from 'react';
import { ThinkingOrb } from '@/components/ui/thinking-orb';
import { BotAvatar } from '@/components/ui/bot-avatar';
import { Trace } from '@/components/ui/trace';
import { Reasoning } from '@/components/ui/reasoning';
import { ChainOfThought } from '@/components/ui/chain-of-thought';
import { Task } from '@/components/ui/task';
import { Plan } from '@/components/ui/plan';
import { Queue } from '@/components/ui/queue';
import { ClinicianTip } from '@/components/ui/clinician-tip';
import { ChatMessage } from '@/components/ui/chat-message';
import { ChatMessageContext, useChatMessageContext } from '@/components/ui/chat-message-context';
import { MessageScroller } from '@/components/ui/message-scroller';
import { PromptInput } from '@/components/ui/prompt-input';
import { CodeBlock } from '@/components/ui/code-block';
import { Sources } from '@/components/ui/sources';
import { InlineCitation } from '@/components/ui/inline-citation';
import { InlineCitationCarousel } from '@/components/ui/inline-citation-carousel';
import { SuggestionChips } from '@/components/ui/suggestion-chips';
import { ModelSelector, type ModelItem, type ThinkingEffort } from '@/components/ui/model-selector';
import { Tool } from '@/components/ui/tool';
import { Checkpoint } from '@/components/ui/checkpoint';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Icon } from '@/components/ui/icon';
import { ComponentDemoProps } from '../types';

export const ThinkingOrbDemo: React.FC<ComponentDemoProps> = () => {
  return (
    <div className="flex flex-col items-center gap-8 py-8">
      {/* States (new default dotSize = 1.25) */}
      <div className="flex flex-wrap items-center justify-center gap-8">
        <div className="flex flex-col items-center gap-2">
          <ThinkingOrb state="working" size="md" />
          <span className="font-mono text-xs text-on-surface-variant">Working</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <ThinkingOrb state="searching" size="md" />
          <span className="font-mono text-xs text-on-surface-variant">Searching Library</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <ThinkingOrb state="solving" size="md" />
          <span className="font-mono text-xs text-on-surface-variant">Analyzing Audio</span>
        </div>
      </div>

      {/* Sizes: sm (20px), md (32px), lg (64px) */}
      <div className="flex flex-wrap items-end justify-center gap-8">
        <div className="flex flex-col items-center gap-2">
          <ThinkingOrb state="working" size="sm" />
          <span className="font-mono text-xs text-on-surface-variant">Small (20px)</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <ThinkingOrb state="working" size="md" />
          <span className="font-mono text-xs text-on-surface-variant">Medium (32px)</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <ThinkingOrb state="working" size="lg" />
          <span className="font-mono text-xs text-on-surface-variant">Large (64px)</span>
        </div>
      </div>

      {/* Visibility comparison: original dotSize vs new default vs primary tint */}
      <div className="flex flex-wrap items-center justify-center gap-8">
        <div className="flex flex-col items-center gap-2">
          <ThinkingOrb state="working" size="md" dotSize={1} />
          <span className="font-mono text-xs text-on-surface-variant">Original (1x)</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <ThinkingOrb state="working" size="md" dotSize={1.25} />
          <span className="font-mono text-xs text-on-surface-variant">Default (1.25x)</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <ThinkingOrb state="working" size="md" color="#1B56E8" />
          <span className="font-mono text-xs text-on-surface-variant">Primary blue</span>
        </div>
      </div>
    </div>
  );
};

export const BotAvatarDemo: React.FC<ComponentDemoProps> = () => {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 py-8">
      <div className="flex flex-col items-center gap-2">
        <BotAvatar type="droid" state="working" size="md" />
        <span className="font-mono text-xs text-on-surface-variant">Speech Assistant</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <BotAvatar type="cat" state="default" size="md" />
        <span className="font-mono text-xs text-on-surface-variant">Practice Companion</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <BotAvatar type="cloud" state="sleeping" size="md" />
        <span className="font-mono text-xs text-on-surface-variant">Audio Monitor</span>
      </div>
    </div>
  );
};

export const TraceDemo: React.FC<ComponentDemoProps> = () => {
  return (
    <div className="w-full max-w-xl mx-auto py-4">
      <Trace variant="default">
        {/* Collapsible execution step with nested details */}
        <Trace.Collapsible defaultOpen>
          <Trace.CollapsibleTrigger>
            <Trace.Line status="complete">
              <Trace.Icon name="search" />
              <Trace.Title>Searched speech exercise library</Trace.Title>
              <Trace.Description>1.2s</Trace.Description>
              <Trace.Badge>4 found</Trace.Badge>
            </Trace.Line>
          </Trace.CollapsibleTrigger>
          <Trace.CollapsibleContent>
            <div className="flex flex-col gap-1.5 pl-6 font-mono text-xs text-on-surface-variant">
              <div className="flex items-center gap-2">
                <span className="size-1 rounded-full bg-success" />
                <span>Found word cards: /r/ sound exercises</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-1 rounded-full bg-success" />
                <span>Checked difficulty level (Level 2)</span>
              </div>
            </div>
          </Trace.CollapsibleContent>
        </Trace.Collapsible>

        {/* Active running step with auto-shimmering title */}
        <Trace.Line status="running">
          <Trace.Icon />
          <Trace.Title>Creating personalized exercise plan</Trace.Title>
          <Trace.Description>In progress</Trace.Description>
        </Trace.Line>

        {/* Completed step with timing and badge */}
        <Trace.Line status="complete">
          <Trace.Icon />
          <Trace.Title>Loaded past audio practice records</Trace.Title>
          <Trace.Description>0.4s</Trace.Description>
          <Trace.Badge>Done</Trace.Badge>
        </Trace.Line>

        {/* Pending step awaiting previous actions */}
        <Trace.Line status="pending">
          <Trace.Icon />
          <Trace.Title>Score speech clarity</Trace.Title>
          <Trace.Description>Next</Trace.Description>
        </Trace.Line>

        {/* Outbound reference link with trailing arrow icon */}
        <a
          href="#reference-materials"
          className="block hover:bg-state-hover transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-none"
        >
          <Trace.Line>
            <Trace.Icon name="menu_book" />
            <Trace.Title>
              Speech Practice Guide (R-Sounds)
              <span className="sr-only">(opens external resource)</span>
            </Trace.Title>
            <Trace.Icon name="open_in_new" />
          </Trace.Line>
        </a>
      </Trace>
    </div>
  );
};

export const ReasoningDemo: React.FC<ComponentDemoProps> = () => {
  return (
    <div className="w-full max-w-xl mx-auto py-4">
      <Reasoning duration="1.8s">
        Based on baseline accuracy (78%) with initial /s/ blends, starting with picture card prompts before moving to sentence drills.
      </Reasoning>
    </div>
  );
};

export const ChainOfThoughtDemo: React.FC<ComponentDemoProps> = () => {
  return (
    <div className="w-full max-w-xl mx-auto py-4">
      <ChainOfThought defaultOpen>
        <ChainOfThought.Header title="Step-by-Step Exercise Plan" stepCount={2} />
        <ChainOfThought.Content>
          <ChainOfThought.Step title="Review Initial /r/ Words" status="complete">
            Correct tongue position achieved on 8 of 10 trials.
          </ChainOfThought.Step>
          <ChainOfThought.Step title="Practice Word Pairs" status="complete">
            Pacing was steady with clear consonant releases.
          </ChainOfThought.Step>
        </ChainOfThought.Content>
      </ChainOfThought>
    </div>
  );
};

export const TaskDemo: React.FC<ComponentDemoProps> = () => {
  return (
    <div className="w-full max-w-xl mx-auto py-4">
      <Task defaultOpen>
        <Task.Trigger title="Daily Word Sound Practice" status="running" />
        <Task.Content>
          <Task.Item title="Warm-up Vowel Sounds" status="complete" />
          <Task.Item title="Practice Initial Consonants" status="running" />
          <Task.Item title="Record 3 Review Sentences" status="pending" />
        </Task.Content>
      </Task>
    </div>
  );
};

export const PlanDemo: React.FC<ComponentDemoProps> = () => {
  return (
    <div className="w-full max-w-xl mx-auto py-4">
      <Plan
        title="Weekly Practice Schedule"
        steps={[
          { id: '1', title: 'Complete Syllable Drills', status: 'complete' },
          { id: '2', title: 'Record Voice Practice', status: 'running' },
          { id: '3', title: 'Therapist Progress Review', status: 'pending' },
        ]}
      />
    </div>
  );
};

export const QueueDemo: React.FC<ComponentDemoProps> = () => {
  return (
    <div className="w-full max-w-xl mx-auto py-4">
      <Queue
        items={[
          { id: '1', title: 'Pronunciation Analysis', status: 'complete' },
          { id: '2', title: 'Voice Recording Evaluation', status: 'running' },
        ]}
      />
    </div>
  );
};

export const ClinicianTipDemo: React.FC<ComponentDemoProps> = () => {
  return (
    <div className="w-full max-w-xl mx-auto py-4">
      <ClinicianTip>
        Encourage gentle breaths between repetitions to help learners maintain a relaxed vocal posture.
      </ClinicianTip>
    </div>
  );
};

export const ChatMessageDemo: React.FC<ComponentDemoProps> = () => {
  return (
    <div className="w-full max-w-xl mx-auto py-4 flex flex-col gap-4">
      <ChatMessage
        role="user"
        content="What exercises work best for practicing the vocalic /r/ sound at home?"
      />
      <ChatMessage
        role="assistant"
        botType="droid"
        content='Start with syllable repetition cards (e.g., "ray", "row", "ree") using picture cues. Spend 5 to 10 minutes once daily with immediate audio feedback.'
      />
    </div>
  );
};

export const PromptInputDemo: React.FC<ComponentDemoProps> = () => {
  const [text, setText] = React.useState('');
  const [hasAttachment, setHasAttachment] = React.useState(true);

  return (
    <div className="w-full max-w-xl mx-auto py-4">
      <PromptInput>
        {hasAttachment && (
          <PromptInput.Attachments>
            <PromptInput.Attachment state="done" size="sm">
              <PromptInput.Attachment.Media>
                <Icon name="description" size="sm" className="text-error" aria-hidden="true" />
              </PromptInput.Attachment.Media>
              <PromptInput.Attachment.Content>
                <PromptInput.Attachment.Title>session-notes-may-2026.pdf</PromptInput.Attachment.Title>
                <PromptInput.Attachment.Description>1.2 MB</PromptInput.Attachment.Description>
              </PromptInput.Attachment.Content>
              <PromptInput.Attachment.Actions>
                <PromptInput.Attachment.Action
                  aria-label="Remove attachment"
                  onClick={() => setHasAttachment(false)}
                >
                  <Icon name="close" size="xs" aria-hidden="true" />
                </PromptInput.Attachment.Action>
              </PromptInput.Attachment.Actions>
            </PromptInput.Attachment>
          </PromptInput.Attachments>
        )}
        <PromptInput.Body>
          <PromptInput.Textarea
            placeholder="Ask a question about exercises or session notes..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </PromptInput.Body>
        <PromptInput.Footer>
          <PromptInput.Tools>
            <PromptInput.AttachButton onFilesSelected={() => setHasAttachment(true)} />
          </PromptInput.Tools>
          <PromptInput.Submit disabled={!text} />
        </PromptInput.Footer>
      </PromptInput>
    </div>
  );
};

export const CodeBlockDemo: React.FC<ComponentDemoProps> = () => {
  const code = `// Sound Accuracy Calculation
function calculateAccuracy(correctTrials: number, totalTrials: number): number {
  if (totalTrials === 0) return 0;
  return Math.round((correctTrials / totalTrials) * 100);
}`;
  return (
    <div className="w-full max-w-xl mx-auto py-4">
      <CodeBlock language="typescript">
        <CodeBlock.Header>
          <CodeBlock.Title>accuracy-calculator.ts</CodeBlock.Title>
          <CodeBlock.CopyButton value={code} />
        </CodeBlock.Header>
        <CodeBlock.Content>{code}</CodeBlock.Content>
      </CodeBlock>
    </div>
  );
};

export const SourcesDemo: React.FC<ComponentDemoProps> = () => {
  return (
    <div className="w-full max-w-xl mx-auto py-4">
      <Sources.Root>
        <Sources.List>
          <Sources.Item
            title="Speech Articulation Practice Guidelines 2026"
            href="https://eolas-speech.org"
            domain="eolas-speech.org"
          />
          <Sources.Item
            title="Paediatric Speech and Language Resources"
            href="https://eolas-speech.org/resources"
            domain="eolas-speech.org"
          />
        </Sources.List>
      </Sources.Root>
    </div>
  );
};

export const InlineCitationDemo: React.FC<ComponentDemoProps> = () => {
  return (
    <div className="w-full max-w-xl mx-auto py-6 text-xs font-sans text-on-surface leading-relaxed">
      Daily home sound practice with audio feedback has been shown to improve articulation clarity by 40%
      <InlineCitation.Badge
        index={1}
        source={{
          title: 'Speech Practice Study 2026',
          url: 'https://nice.org.uk',
          domain: 'nice.org.uk',
        }}
      />.
    </div>
  );
};

export const InlineCitationCarouselDemo: React.FC<ComponentDemoProps> = () => {
  const sources = [
    {
      title: 'Minimal Pairs Intervention Review',
      url: 'https://nice.org.uk',
      domain: 'nice.org.uk',
      quote: 'Structured contrast drills accelerated phonological generalization across 12-week blocks.',
    },
    {
      title: 'Paediatric Speech Motor Practice',
      url: 'https://rcslt.org',
      domain: 'rcslt.org',
      quote: 'Short daily parent-led home drills maintained accuracy gains between clinic visits.',
    },
  ];
  return (
    <div className="w-full max-w-xl mx-auto py-6 text-xs font-sans text-on-surface leading-relaxed">
      Evidence-based contrast sets pair visual cues with short home practice blocks
      <InlineCitation interactive>
        <InlineCitation.Trigger index="1-2" label="2 citations" />
        <InlineCitation.Card>
          <InlineCitationCarousel>
            <InlineCitationCarousel.Header>
              <InlineCitationCarousel.Index total={sources.length} />
              <div className="flex items-center gap-4">
                <InlineCitationCarousel.Prev />
                <InlineCitationCarousel.Next />
              </div>
            </InlineCitationCarousel.Header>
            <InlineCitationCarousel.Content>
              {sources.map((src) => (
                <InlineCitationCarousel.Item key={src.title}>
                  <InlineCitation.Body>
                    <InlineCitation.Source title={src.title} url={src.url} domain={src.domain} />
                    <InlineCitation.Quote>{src.quote}</InlineCitation.Quote>
                  </InlineCitation.Body>
                </InlineCitationCarousel.Item>
              ))}
            </InlineCitationCarousel.Content>
          </InlineCitationCarousel>
        </InlineCitation.Card>
      </InlineCitation>.
    </div>
  );
};

export const SuggestionChipsDemo: React.FC<ComponentDemoProps> = () => {
  return (
    <div className="w-full max-w-xl mx-auto py-4">
      <SuggestionChips
        suggestions={[
          'Review Vowel Warm-ups',
          'Suggest /r/ Sound Drills',
          'Review Weekly Accuracy',
        ]}
        onSelect={() => {}}
      />
    </div>
  );
};

const DEMO_MODELS: ModelItem[] = [
  {
    value: 'standard',
    label: 'Standard',
    description: 'Balanced speed and clinical reasoning',
  },
  {
    value: 'fast',
    label: 'Fast',
    description: 'Quick drafts and brief session summaries',
  },
  {
    value: 'reasoning',
    label: 'Deep Reasoning',
    description: 'Detailed assessment notes and planning',
  },
];

export const ModelSelectorDemo: React.FC<ComponentDemoProps> = () => {
  const [model, setModel] = React.useState('standard');
  const [effort, setEffort] = React.useState<ThinkingEffort>('medium');
  return (
    <div className="w-full max-w-sm mx-auto py-4 flex justify-center">
      <ModelSelector.Root>
        <ModelSelector.Model models={DEMO_MODELS} value={model} onValueChange={setModel} />
        <ModelSelector.Effort value={effort} onValueChange={setEffort} />
      </ModelSelector.Root>
    </div>
  );
};

export const ToolDemo: React.FC<ComponentDemoProps> = () => {
  return (
    <div className="w-full max-w-xl mx-auto py-4">
      <Tool.Root status="complete">
        <Tool.Header name="Speech exercise library" iconName="menu_book" status="complete" duration="1.2s" />
        <Tool.Content>
          <div className="p-3 text-xs font-mono bg-surface-container-low rounded-b-lg border-t border-outline-variant/60">
            Speech cards loaded: 24 sound pairs | Level: Grade 2 | Status: Ready
          </div>
        </Tool.Content>
      </Tool.Root>
    </div>
  );
};

export const CheckpointDemo: React.FC<ComponentDemoProps> = () => {
  return (
    <div className="w-full max-w-xl mx-auto py-4">
      <Checkpoint
        label="Conversation checkpoint created"
        turn={4}
        onRestore={() => {}}
      />
    </div>
  );
};

interface DemoScrollMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const INITIAL_SCROLLER_MESSAGES: DemoScrollMessage[] = [
  {
    id: 'm1',
    role: 'user',
    content: 'Which warm-up sounds work best before starting /r/ word lists?',
  },
  {
    id: 'm2',
    role: 'assistant',
    content: 'Start with gentle vocal glides and relaxed humming for 60 seconds to reduce jaw tension.',
  },
  {
    id: 'm3',
    role: 'user',
    content: 'Should we practice initial words before medial syllables?',
  },
  {
    id: 'm4',
    role: 'assistant',
    content: 'Yes. Begin with clear initial syllables like "ray" and "row" before moving into longer sentences.',
  },
];

export const MessageScrollerDemo: React.FC<ComponentDemoProps> = () => {
  const [messages, setMessages] = React.useState<DemoScrollMessage[]>(INITIAL_SCROLLER_MESSAGES);
  const nextTurnRef = React.useRef(5);

  const handleAddTurn = () => {
    const turn = nextTurnRef.current;
    nextTurnRef.current += 1;
    setMessages((prev) => [
      ...prev,
      {
        id: `m${turn}`,
        role: turn % 2 === 1 ? 'user' : 'assistant',
        content:
          turn % 2 === 1
            ? `Practice round ${turn}: How did the learner handle ten repetitions?`
            : `Note ${turn}: Eight of ten repetitions were clear with brief mirror cues.`,
      },
    ]);
  };

  return (
    <div className="w-full max-w-xl mx-auto py-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-sans text-on-surface-variant">
          Scroll up to reveal the jump-to-bottom button, then add a message.
        </span>
        <Button size="sm" variant="outline" colorRole="neutral" onClick={handleAddTurn}>
          <Icon name="add" size="xs" aria-hidden="true" />
          <span>Add message</span>
        </Button>
      </div>
      <MessageScroller className="h-64 rounded-lg border border-outline-variant bg-background">
        <MessageScroller.Viewport aria-label="Sample practice conversation">
          <MessageScroller.Content>
            {messages.map((msg) => (
              <MessageScroller.Item
                key={msg.id}
                messageId={msg.id}
                scrollAnchor={msg.role === 'user'}
              >
                <ChatMessage
                  role={msg.role}
                  botType={msg.role === 'assistant' ? 'droid' : undefined}
                  content={msg.content}
                />
              </MessageScroller.Item>
            ))}
          </MessageScroller.Content>
        </MessageScroller.Viewport>
        <MessageScroller.Button direction="end" />
      </MessageScroller>
    </div>
  );
};

const ChatContextStatusBadge: React.FC = () => {
  const { inMessage, role } = useChatMessageContext();
  return (
    <div className="flex items-center justify-between gap-2 text-xs font-sans text-on-surface-variant">
      <span>Surface mode</span>
      <Badge variant="soft" colorRole={inMessage ? 'primary' : 'neutral'} size="sm">
        {inMessage ? `Inside ${role} bubble` : 'Standalone card'}
      </Badge>
    </div>
  );
};

export const ChatMessageContextDemo: React.FC<ComponentDemoProps> = () => {
  const [inMessage, setInMessage] = React.useState(true);

  return (
    <div className="w-full max-w-xl mx-auto py-4 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-sans text-on-surface-variant">
          Toggle context to see child helpers adapt their framing automatically.
        </span>
        <Button
          size="sm"
          variant={inMessage ? 'filled' : 'outline'}
          colorRole={inMessage ? 'primary' : 'neutral'}
          onClick={() => setInMessage((prev) => !prev)}
        >
          <span>{inMessage ? 'In message: On' : 'In message: Off'}</span>
        </Button>
      </div>

      <ChatMessageContext.Provider value={{ inMessage, role: 'assistant' }}>
        <div className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface p-4">
          <ChatContextStatusBadge />
          <ClinicianTip>
            Cue a brief breath pause before multi-syllable words to keep pacing steady.
          </ClinicianTip>
        </div>
      </ChatMessageContext.Provider>
    </div>
  );
};
