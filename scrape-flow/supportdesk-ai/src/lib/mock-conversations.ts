import { subHours, subMinutes } from "date-fns"
import { Conversation, Message, Agent, ConversationStatus, Priority, Source } from "@/types/conversations"

const FAKE_NAMES = [
  "Aryan Verma", "Sneha Malhotra", "Raj Kumar", "Priya Sharma", "Rahul Davis", 
  "Anita Desai", "Vikram Singh", "Neha Gupta", "Amit Patel", "Kavita Reddy",
  "John Doe", "Jane Smith", "Michael Johnson", "Emily Williams", "David Brown"
]

const FAKE_LOCATIONS = [
  "New Delhi, IN", "Mumbai, IN", "Bengaluru, IN", "London, UK", "New York, US",
  "Sydney, AU", "Toronto, CA", "Singapore, SG", "Dubai, AE", "Berlin, DE"
]

const STATUSES: ConversationStatus[] = ['open', 'resolved', 'pending', 'spam', 'snoozed']
const PRIORITIES: Priority[] = ['urgent', 'high', 'medium', 'low']
const SOURCES: Source[] = ['widget', 'email', 'api']
const TAGS_POOL = ['billing', 'support', 'technical', 'feedback', 'feature', 'urgent', 'bug', 'sales', 'refund', 'login']

export const MOCK_AGENTS: Agent[] = [
  { id: 'agent_1', name: 'Aaftab Jafri', email: 'aaftab@supportley.ai' },
  { id: 'agent_2', name: 'Sarah Chen', email: 'sarah@supportley.ai' },
  { id: 'agent_3', name: 'Marcus Johnson', email: 'marcus@supportley.ai' }
]

const MESSAGE_POOL = [
  "Hi! I wanted to check my subscription status. My account isn't renewing after the payment was processed.",
  "Hello! Thanks for reaching out. Let me check the billing log on our payment processor. I see the transaction completed.",
  "Please find the payment receipt attached here.",
  "How do I embed the chat widget on an Angular app?",
  "You can import our script into your index.html or create a dedicated script component. Here is the reference doc link.",
  "Got it working, thank you so much!",
  "Still waiting for the refund status of transaction #8821.",
  "I'm getting a 500 error when trying to access the analytics dashboard.",
  "Can you help me reset my password? I didn't receive the email.",
  "Is it possible to upgrade my plan in the middle of the billing cycle?",
  "Our team would like to schedule a demo of the new enterprise features.",
  "The mobile app keeps crashing on iOS 17 when I open the notifications tab.",
  "Thank you, that solved my problem perfectly! Have a great day.",
  "I don't understand how to set up the SSO integration with Okta.",
  "Could you please expedite this request? It's blocking our entire team."
]

function generateMockMessages(seed: number): Message[] {
  const count = 4 + (seed % 8);
  return Array.from({ length: count }, (_, i) => ({
    id: `msg_${seed}_${i}`,
    content: MESSAGE_POOL[(seed + i) % MESSAGE_POOL.length],
    sender: i % 2 === 0 ? 'user' : (i % 4 === 1 ? 'bot' : 'agent'),
    senderName: i % 2 === 0 ? FAKE_NAMES[seed % FAKE_NAMES.length] : (i % 4 === 1 ? 'SupportLey AI' : MOCK_AGENTS[seed % MOCK_AGENTS.length].name),
    type: 'text',
    isPrivateNote: false,
    status: 'read' as const,
    createdAt: subMinutes(new Date(), (count - i) * 15),
  }));
}

export const MOCK_CONVERSATIONS: Conversation[] = Array.from({ length: 50 }, (_, i) => {
  const messages = generateMockMessages(i);
  return {
    id: `conv_${i + 1}`,
    contact: {
      id: `user_${i}`,
      name: FAKE_NAMES[i % FAKE_NAMES.length],
      email: `user${i}@example.com`,
      avatar: undefined,
      isOnline: Math.random() > 0.7,
      location: FAKE_LOCATIONS[i % FAKE_LOCATIONS.length],
      firstSeen: `${Math.floor(Math.random() * 6) + 1} months ago`,
      phone: Math.random() > 0.5 ? `+1 (555) 01${Math.floor(10 + Math.random() * 90)}` : undefined
    },
    status: STATUSES[i % STATUSES.length],
    priority: PRIORITIES[i % PRIORITIES.length],
    tags: TAGS_POOL.slice(0, Math.floor(Math.random() * 4) + 1),
    assignedTo: i % 3 === 0 ? MOCK_AGENTS[0] : (i % 3 === 1 ? MOCK_AGENTS[1] : null),
    lastMessage: messages[messages.length - 1].content,
    isRead: Math.random() > 0.3,
    source: SOURCES[i % SOURCES.length],
    csatScore: Math.random() > 0.5 && STATUSES[i % STATUSES.length] === 'resolved' ? Math.floor(Math.random() * 5) + 1 : null,
    createdAt: subHours(new Date(), Math.floor(Math.random() * 72) + 1),
    updatedAt: messages[messages.length - 1].createdAt,
    messages: messages,
  }
});
