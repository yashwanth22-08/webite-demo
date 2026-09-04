export type ServiceCategory = 'web' | 'video' | 'design';

export interface ServiceItem {
  id: string;
  category: ServiceCategory;
  title: string;
  shortDesc: string;
  fullDesc: string;
  iconName: string;
  badge?: string;
  deliverables: string[];
  technologies: string[];
  turnaround: string;
}

export type ProjectCategory = 'all' | 'web' | 'video';

export interface ProjectItem {
  id: string;
  title: string;
  client: string;
  category: 'web' | 'video';
  tags: string[];
  summary: string;
  impactMetric: string;
  imageUrl: string;
  videoAspect?: 'vertical' | 'horizontal';
  videoPreviewUrl?: string;
  liveUrl?: string;
  featured: boolean;
  deliverables: string[];
}

export interface ProcessStep {
  stepNumber: string;
  title: string;
  subtitle: string;
  duration: string;
  description: string;
  activities: string[];
  deliverable: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  category: 'web' | 'video' | 'combo';
  tagline: string;
  priceINR: string;
  priceUSD: string;
  billingType: string;
  popular?: boolean;
  features: string[];
  idealFor: string;
  turnaround: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  company: string;
  avatar: string;
  rating: number;
  projectType: string;
  feedback: string;
  metric?: string;
}

export interface FAQItem {
  question: string;
  answer: string;
  category: 'general' | 'web' | 'video' | 'pricing';
}
