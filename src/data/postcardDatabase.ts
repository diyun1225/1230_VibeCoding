import type {PostcardBackgroundId} from './postcards';

export type QuoteMood = 'night' | 'classic' | 'solitude' | 'sisyphus' | 'newyear';

export interface FrontQuoteEntry {
  id: string;
  title: string;
  subtitle: string;
  mood: QuoteMood;
}

export interface BackMessageEntry {
  id: string;
  text: string;
}

export interface GeneratedPostcard {
  backgroundId: PostcardBackgroundId;
  frontQuote: FrontQuoteEntry;
  backMessage: BackMessageEntry;
  /** Collectible edition code printed on the back, derived deterministically from this card draw */
  seriesCode: string;
}

/** Mood-to-background pairings so imagery harmonizes with the front quote style */
export const MOOD_BACKGROUNDS: Record<QuoteMood, PostcardBackgroundId[]> = {
  night: ['midnight-lab', 'city', 'aurora'],
  classic: ['vintage-study', 'midnight-lab'],
  solitude: ['lonely-boat', 'fuji', 'aurora'],
  sisyphus: ['sisyphus', 'vintage-study', 'lonely-boat'],
  newyear: ['fireworks', 'fuji', 'city', 'aurora'],
};

/**
 * 正面語錄資料庫（50 則使用者提供 + 1 則原有未重複語錄，共 51 則）
 * 可直接新增或修改此陣列，無需更動介面程式。
 */
export const FRONT_QUOTES: FrontQuoteEntry[] = [
  {id: '01', title: '努力不一定會成功', subtitle: '但你連論文都沒打開，是在期待什麼？', mood: 'classic'},
  {id: '02', title: '你已經很棒了', subtitle: '但這跟你的研究進度是兩回事。', mood: 'night'},
  {id: '03', title: '相信自己的選擇', subtitle: '畢竟當初也是你自己決定讀研究所的。', mood: 'solitude'},
  {id: '04', title: '每個人都有自己的步調', subtitle: '但 Deadline 沒有。', mood: 'night'},
  {id: '05', title: '你值得更好的未來', subtitle: '所以要不要先把論文寫完？', mood: 'classic'},
  {id: '06', title: '不要給自己太大的壓力', subtitle: '給了這麼多壓力，進度也沒比較快。', mood: 'sisyphus'},
  {id: '07', title: '每天都是新的開始', subtitle: '你到底什麼時候要結束？', mood: 'sisyphus'},
  {id: '08', title: '你並不是沒有進步', subtitle: '至少已經比去年更想畢業了。', mood: 'newyear'},
  {id: '09', title: '保持對世界的好奇心', subtitle: '尤其是你到底什麼時候能畢業。', mood: 'solitude'},
  {id: '10', title: '勇敢追求自己的夢想', subtitle: '不要一直追求新的研究方向。', mood: 'solitude'},
  {id: '11', title: '不要否定自己的努力', subtitle: '先確認自己真的有努力。', mood: 'classic'},
  {id: '12', title: '學會放過自己', subtitle: '教授放過你了嗎？', mood: 'night'},
  {id: '13', title: '休息是為了走更長遠的路', subtitle: '但你今天好像還沒出發。', mood: 'solitude'},
  {id: '14', title: '你比想像中更有潛力', subtitle: '目前也只有想像。', mood: 'night'},
  {id: '15', title: '不要害怕走得太慢', subtitle: '你比較需要擔心根本沒在走。', mood: 'sisyphus'},
  {id: '16', title: '成功需要耐心', subtitle: '不是叫你原地等待成功。', mood: 'classic'},
  {id: '17', title: '你的人生由你決定', subtitle: '但畢業日期可能不是。', mood: 'classic'},
  {id: '18', title: '失敗是成功之母', subtitle: '你的實驗目前家庭成員眾多。', mood: 'sisyphus'},
  {id: '19', title: '一切都會慢慢好起來', subtitle: '本假設尚未通過驗證。', mood: 'classic'},
  {id: '20', title: '人生沒有標準答案', subtitle: '但你的實驗最好有 Baseline。', mood: 'classic'},
  {id: '21', title: '不要害怕別人的批評', subtitle: 'Reviewer 2 正在等你。', mood: 'night'},
  {id: '22', title: '不要讓過去限制自己', subtitle: '先把去年沒做完的事情做完。', mood: 'newyear'},
  {id: '23', title: '你的努力終將被看見', subtitle: '建議先整理成 Meeting 簡報。', mood: 'night'},
  {id: '24', title: '所有經歷都有意義', subtitle: '除了你重跑卻沒存結果的實驗。', mood: 'sisyphus'},
  {id: '25', title: '勇於嘗試新的可能性', subtitle: '原本的模型到底跑完了沒？', mood: 'night'},
  {id: '26', title: '學會活在當下', subtitle: '你能不能先把今天的事做完？', mood: 'solitude'},
  {id: '27', title: '夢想終將照進現實', subtitle: '目前只有螢幕照在你的臉上。', mood: 'night'},
  {id: '28', title: '不要急於證明自己', subtitle: '但口試委員可能需要證據。', mood: 'classic'},
  {id: '29', title: '相信自己的直覺', subtitle: '實驗結果表示不太同意。', mood: 'classic'},
  {id: '30', title: '學術之路並不孤單', subtitle: '還有一堆沒讀完的論文陪著你。', mood: 'classic'},
  {id: '31', title: '知識就是力量', subtitle: '你的 PDF 收藏量確實很有力量。', mood: 'classic'},
  {id: '32', title: '總有一天你會抵達終點', subtitle: '希望不是延畢上限。', mood: 'solitude'},
  {id: '33', title: '接受自己的不完美', subtitle: '審查委員不一定接受。', mood: 'classic'},
  {id: '34', title: '善用手邊的資源', subtitle: '不是把所有事情都交給 AI。', mood: 'night'},
  {id: '35', title: '不必追求完美的人生', subtitle: '你的論文至少先有個初稿。', mood: 'solitude'},
  {id: '36', title: '成長需要不斷反思', subtitle: '不要只反思為什麼當初要讀研。', mood: 'solitude'},
  {id: '37', title: '你並沒有浪費時間', subtitle: '至少網站做得越來越漂亮了。', mood: 'night'},
  {id: '38', title: '不要忘記自己的初心', subtitle: '你當初不是說想做研究嗎？', mood: 'solitude'},
  {id: '39', title: '今天也是值得期待的一天', subtitle: '希望你期待的不是教授取消 Meeting。', mood: 'night'},
  {id: '40', title: '每一次挫折都讓你更強大', subtitle: '你的模型都還沒變強。', mood: 'sisyphus'},
  {id: '41', title: '遇到困難不要輕易放棄', subtitle: '也不要馬上換一個研究題目。', mood: 'sisyphus'},
  {id: '42', title: '你比昨天更接近畢業', subtitle: '純粹因為時間過了一天。', mood: 'solitude'},
  {id: '43', title: '明天一定會更好', subtitle: '昨天的你也是這樣說的。', mood: 'newyear'},
  {id: '44', title: '保持學習的熱情', subtitle: '先別急著購買下一門課程。', mood: 'night'},
  {id: '45', title: '不要和別人比較', subtitle: '先看看自己跟上週的差異。', mood: 'classic'},
  {id: '46', title: '每個人都值得被肯定', subtitle: '請附上實驗數據及消融分析。', mood: 'classic'},
  {id: '47', title: '不要在意暫時的失敗', subtitle: '先確認它到底是不是暫時的。', mood: 'sisyphus'},
  {id: '48', title: '相信過程，而不是結果', subtitle: '教授通常兩個都要看。', mood: 'sisyphus'},
  {id: '49', title: '新的一年，新的自己', subtitle: '舊的論文，舊的待辦事項。', mood: 'newyear'},
  {id: '50', title: '新年快樂', subtitle: '快樂尚未具有統計顯著性。', mood: 'newyear'},
  {id: '51', title: '一切都是最好的安排', subtitle: '除了你安排的研究時程。', mood: 'sisyphus'},
];

/**
 * 背面慰問信留言資料庫（共 20 則）
 * 背面固定於上方顯示「親愛的研究生：」，因此第 01 則省略重複開頭稱謂。
 */
export const BACK_MESSAGES: BackMessageEntry[] = [
  {id: '01', text: '聽說你最近很忙。雖然不知道你在忙什麼，但從研究進度來看，應該不是在忙論文。'},
  {id: '02', text: '希望你收到這張明信片的時候，已經看完今天預計閱讀的論文。如果沒有，請問你現在又在幹嘛？'},
  {id: '03', text: '你不需要每天都很有生產力，但如果每天都沒有生產力，那我們可能需要重新討論一下。'},
  {id: '04', text: '聽說你又找到了一個很有趣的研究方向。恭喜，原本的研究方向正式成為另一個未完成的專案。'},
  {id: '05', text: '不要太在意別人的研究成果。畢竟別人有成果這件事情，已經足夠讓你在意了。'},
  {id: '06', text: '相信自己一定能夠順利畢業。雖然目前沒有任何實驗數據支持這項假設，但我們尊重你的信仰。'},
  {id: '07', text: '今天又是充滿希望的一天。希望你不要再花兩個小時整理學習計畫，然後告訴自己今天已經很努力了。'},
  {id: '08', text: '你最近是不是覺得時間過得很快？研究進度可能也是這麼覺得的，所以它選擇留在原地等你。'},
  {id: '09', text: '當初想讀研究所的你，應該沒有想到自己會走到今天。沒關係，現在的你也不知道接下來要走去哪裡。'},
  {id: '10', text: '希望你能找到研究與生活之間的平衡。不過在那之前，建議先確認你的生活裡面到底有沒有研究。'},
  {id: '11', text: '每當你覺得自己不適合讀研究所的時候，記得看看自己的學籍。至少學校目前還沒有提出異議。'},
  {id: '12', text: '別灰心，研究本來就需要反覆嘗試。只是我們比較好奇，你到底要反覆嘗試幾次才願意承認方法有問題？'},
  {id: '13', text: '感謝你抽空閱讀這張明信片。根據目前的觀測結果，你閱讀廢話的效率明顯高於閱讀論文。'},
  {id: '14', text: '新的一年，祝你模型順利收斂、實驗順利執行、教授順利回覆。以上三項祝福均不提供成功保證。'},
  {id: '15', text: '如果你現在正在逃避研究，請安心，這張明信片不會責怪你。因為你的 Deadline 自然會處理這件事。'},
  {id: '16', text: '有時候不是你不夠努力，而是你把所有努力都花在那些看起來很努力的事情上。'},
  {id: '17', text: '你已經證明自己有能力做網站、設計介面、製作圖表及規劃課程。現在只剩下當初讀研究所的主要目的還沒有證明。'},
  {id: '18', text: '建議你偶爾停下腳步，回顧自己這個月完成了什麼。若回顧過程耗時不到三秒，請重新審視時間分配。'},
  {id: '19', text: '研究所教會我們獨立思考。至於你為什麼連研究動機都要詢問 AI，本中心不予評論。'},
  {id: '20', text: '謝謝你使用 DIDI-TREE 情緒支持服務。如果你感覺自己變得更焦慮，代表本次服務成功使你重新認識現況。'},
];

function pickRandomExcluding<T>(
  list: readonly T[],
  excludePredicate?: (item: T) => boolean,
): T {
  const candidates = excludePredicate ? list.filter((item) => !excludePredicate(item)) : list;
  const pool = candidates.length > 0 ? candidates : list;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * 隨機生成一張完整明信片，並避免連續出現相同的正面語錄、背面留言及背景圖片。
 * 背景會依正面語錄的風格情緒（mood）自動搭配。
 */
export function generateRandomPostcard(previous?: GeneratedPostcard | null): GeneratedPostcard {
  const frontQuote = pickRandomExcluding(
    FRONT_QUOTES,
    previous ? (q) => q.id === previous.frontQuote.id : undefined,
  );

  const backMessage = pickRandomExcluding(
    BACK_MESSAGES,
    previous ? (m) => m.id === previous.backMessage.id : undefined,
  );

  const preferredBgs = MOOD_BACKGROUNDS[frontQuote.mood];
  const backgroundId = pickRandomExcluding(
    preferredBgs,
    previous ? (bg) => bg === previous.backgroundId : undefined,
  );

  const seriesCode = `NO. ${frontQuote.id}-${backMessage.id}`;

  return {
    backgroundId,
    frontQuote,
    backMessage,
    seriesCode,
  };
}
