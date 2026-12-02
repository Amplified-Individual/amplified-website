import { writeFile } from 'node:fs/promises';
import { copy } from '../dist/case-content.js';

for (const lang of ['zh', 'en']) {
  const c = copy[lang];
  const lines = [
    `# Amplified · C. Jason Woodard`, '', `${c.titleOne} ${c.titleTwo}`, '',
    c.teacherStatus, '', `## ${c.learningGoalTitle}`, '', c.learningGoal, '',
    `## ${c.suitableTitle}`, '', c.suitable, '',
    lang === 'zh' ? '## 约 17 分钟的课堂活动' : '## A classroom activity of about 17 minutes', '',
    ...c.lesson.map(row => lang === 'zh' ? `- **${row[0]} 分钟 · ${row[1]}**：${row[2]}` : `- **${row[0]} min · ${row[1]}**: ${row[2]}`), '',
    `## ${c.facilitationTitle}`, '', c.facilitation, '', `## ${c.followupTitle}`, '', c.followup, '',
    `## ${c.sourceTitle}`, '', c.sourceDetail, '', c.draftNote, '', c.exerciseNote, '',
    lang === 'zh' ? '## 页面使用' : '## Using the page', '',
    lang === 'zh'
      ? '首次点击进入访谈，或开始播放／定位片段时，页面会保留当时的选择与理由。可跳过前测；跳过后反思不会假装已有前后对照。反思可以保留、调整或暂缓判断，至少写下一条理由或具体例子，再整理与下载反思卡。卡片随编辑更新。'
      : 'The first interview entry, playback, or passage selection records the current choices and reason. Learners may skip the starting judgment; their reflection will not claim a before-and-after comparison. They may retain, revise, or suspend judgment. A current position and a reason or specific example are needed to make a card. The card updates with subsequent edits.', '',
    c.privacy, '',
    lang === 'zh' ? '人物资料：[HKU School of Innovation](https://i-school.hku.hk/people/jason-woodard/)' : 'Speaker profile: [HKU School of Innovation](https://i-school.hku.hk/people/jason-woodard/)', ''
  ];
  await writeFile(new URL(`../dist/assets/teaching-note-${lang}.md`, import.meta.url), lines.join('\n'));
}
