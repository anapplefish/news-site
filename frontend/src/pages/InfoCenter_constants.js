import { useState } from 'react';
import './InfoCenter.css';

const STAGES = [
  { key: 'preparing', label: '备孕', icon: '🌱' },
  { key: 'pregnant',  label: '孕期', icon: '🤰' },
  { key: 'postpartum',label: '产后', icon: '🌸' },
  { key: 'parenting', label: '育儿0-3岁', icon: '👶' },
  { key: 'policy',    label: '政策权益', icon: '📋' },
  { key: 'faq',       label: '常见问答', icon: '❓' },
];

const TAG_COLORS = {
  '官方':'badge-blue','医院':'badge-green','权威':'badge-purple',
  '心理':'badge-purple','WHO':'badge-green','医学':'badge-blue','FAQ':'badge-yellow'
};

export { STAGES, TAG_COLORS };
