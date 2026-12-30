export interface FortuneItem {
  id: string;
  level: string;
  poem: string;
  discussion: string;
  retracted?: boolean;
}

export const FORTUNES: readonly FortuneItem[] = [
  {
    id: '01',
    level: '大凶',
    poem: '書卷未啟，宏圖已立；千般構想，無一落實。',
    discussion: '好了啦，又在想新的研究方向，原本那篇論文看完了沒？',
  },
  {
    id: '02',
    level: '中凶',
    poem: '藏書千卷，所閱無幾。',
    discussion: 'Zotero 裡面都是論文，腦袋裡面都是空白。你是在做研究還是在蒐集 PDF？',
  },
  {
    id: '03',
    level: '大凶',
    poem: '借智於機，終忘己智。',
    discussion: '論文叫 AI 看，程式叫 AI 寫，簡報叫 AI 做，啊你到底來研究所幹嘛？',
  },
  {
    id: '04',
    level: '極凶',
    poem: '欲研天下事，未解眼前題。',
    discussion: '連 baseline 都還沒跑完，就想著結合賽局理論、強化學習跟大型語言模型。',
  },
  {
    id: '05',
    level: '小凶',
    poem: '工欲善其事，終日利其器。',
    discussion: '又在整理 Notion？把學習系統做得這麼漂亮，是有真的開始學習了嗎？',
  },
  {
    id: '06',
    level: '大凶',
    poem: '昨日言明日，明日復明日。',
    discussion: '昨天的你說今天要看論文，今天的你決定相信明天的自己。你們三個到底誰要負責？',
  },
  {
    id: '07',
    level: '極凶',
    poem: '參數萬千，所得甚微。',
    discussion: '模型訓練了三個小時，RMSE 只下降 0.001，你最好想好 Meeting 要怎麼解釋。',
  },
  {
    id: '08',
    level: '中凶',
    poem: '一念改之，萬事重來。',
    discussion: '原本只想改一個按鈕，現在整個網站都重寫了。請問論文呢？',
  },
  {
    id: '09',
    level: '大凶',
    poem: '他山有玉，己山無石。',
    discussion: '又覺得別人的研究比較有意義了？先把自己的實驗做完再來羨慕別人好嗎？',
  },
  {
    id: '10',
    level: '末凶',
    poem: '百頁之文，止於摘要。',
    discussion: 'Abstract 看完就覺得自己看完一篇論文，你對「閱讀」的定義還真寬鬆。',
  },
  {
    id: '11',
    level: '大凶',
    poem: '聞之一二，自謂通曉。',
    discussion: 'AI 解釋的時候一直說「喔喔懂了」，關掉聊天室之後什麼都講不出來。',
  },
  {
    id: '12',
    level: '極凶',
    poem: '欲求創新，反困於新。',
    discussion: '每天都在找創新點，現在最有創意的部分是你逃避實驗的方式。',
  },
  {
    id: '13',
    level: '中凶',
    poem: '事無巨細，皆入圖表。',
    discussion: '花三個小時美化架構圖，研究方法還沒想清楚，你是來讀資工還是讀視傳？',
  },
  {
    id: '14',
    level: '大凶',
    poem: '雜務纏身，正事未行。',
    discussion: '學弟的計畫書改完了、社群課程規劃好了、網站也做好了。恭喜，只有自己的論文沒有進度。',
  },
  {
    id: '15',
    level: '極凶',
    poem: '身在碩二，心猶碩一。',
    discussion: '都碩二了還在找研究方向，你是在做碩士論文還是在做大學探索課程？',
  },
  {
    id: '16',
    level: '大凶',
    poem: '日有百志，夜無一成。',
    discussion: '英文想學、論文想看、網站想做、社群想經營。一天只有二十四小時，你是有幾個自己？',
  },
  {
    id: '17',
    level: '小凶',
    poem: '求籤問卜，不如執筆。',
    discussion: '好了啦，還在這邊抽籤，滾回去看論文好嗎？',
  },
  {
    id: '18',
    level: '中凶',
    poem: '萬事俱備，唯欠始行。',
    discussion: '教材買了、課程買了、學習計畫排好了。現在只剩下最困難的部分：真的開始。',
  },
  {
    id: '19',
    level: '大凶',
    poem: '所思甚遠，所行甚近。',
    discussion: '研究架構畫得可以拯救全台灣的能源危機，結果資料前處理還沒做完。',
  },
  {
    id: '20',
    level: '極凶',
    poem: '問君貢獻，四座無聲。',
    discussion: '研究動機講了五分鐘，技術架構講了十分鐘，啊所以你的研究貢獻到底是什麼？',
  },
  {
    id: '21',
    level: '中凶',
    poem: '文獻如海，寸步難行。',
    discussion: '看一篇論文遇到十個不懂的名詞，查完十個名詞之後忘記原本在看哪篇論文。',
  },
  {
    id: '22',
    level: '大凶',
    poem: '程式無誤，理路不明。',
    discussion: '程式跑得動不代表你懂它。教授問你為什麼這樣做的時候，不要回答「Claude 說的」。',
  },
  {
    id: '23',
    level: '極凶',
    poem: '進度如常，期限將至。',
    discussion: '下禮拜又要 Meeting 了，上禮拜說要做的事情是不是可以直接複製到下禮拜？',
  },
  {
    id: '24',
    level: '大凶',
    poem: '比較諸法，難辨優劣。',
    discussion: 'XGBoost、LSTM、TFT 全部跑一遍，最後 Persistence 跟你表現差不多。請問這幾個禮拜在忙什麼？',
  },
  {
    id: '25',
    level: '大凶',
    poem: '求知之路，止於收藏。',
    discussion: '看到有趣的 GitHub 就按 Star、看到有趣的論文就存起來。你的人生是一個 Bookmark Manager 嗎？',
  },
  {
    id: '26',
    level: '極凶',
    poem: '日夜操勞，難言所成。',
    discussion: '每天都覺得自己很忙，到底完成了什麼？不要跟我說你今天開了多少個分頁。',
  },
  {
    id: '27',
    level: '中凶',
    poem: '欲渡他人，己舟未穩。',
    discussion: '花一整天教學弟怎麼寫研究計畫，晚上打開自己的研究計畫陷入沉默。',
  },
  {
    id: '28',
    level: '大凶',
    poem: '問道於機，答非己言。',
    discussion: '簡報上的每個字你都認識，組合起來卻不知道是什麼意思。這份簡報的作者到底是誰？',
  },
  {
    id: '29',
    level: '極凶',
    poem: '初志濟世，今志離校。',
    discussion: '入學前想做出改變世界的研究，現在只想知道教授什麼時候願意讓你口試。',
  },
  {
    id: '30',
    level: '大吉（撤稿）',
    poem: '所求皆遂，萬事亨通。',
    discussion: '你還真的以為有大吉喔？因正向實驗結果無法重現，本籤已正式撤稿。請重新抽樣。',
    retracted: true,
  },
  {
    id: '31',
    level: '大凶・友情限定',
    poem: '學業無成，幸有故人；論文未動，煙霧先行。',
    discussion: '欸恭喜，獲得了與阿偉一起抽菸的資格。研究所讀到現在，總算有一項資格是不用教授同意就能取得的。',
  },
];
