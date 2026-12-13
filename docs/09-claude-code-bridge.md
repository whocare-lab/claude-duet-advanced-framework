# 09｜Claude Code 橋接：讓 Duet 當調度員

## 機制（已查證）

- Duet 可以啟動 Claude Code 工作階段，或發訊息到既有的工作階段（S1）。
- 它在發訊息給工作階段、任務或專案前會先問，除非你選擇「永遠允許」；權限在「Change Claude's access」控制（S1）。
- 正式版：可在 App 內啟動專案或 Claude Code 工作階段；Duet 發訊息給工作階段時可以不用每次跳權限卡，由 Auto mode 逐一檢查（S3）。
- 對你電腦上的工作階段，它可能會要求你把該對話限制在信任裝置上（S1）。

## 第三方實測重點（S6、S7）

- 啟動工作階段的卡片包含：**Where**（雲端或你的電腦）、**Repository**、**Permission**。
- Permission 有三種：**Auto**（預設，執行較低風險動作、擋下其他）、**Accept edits**、**Plan**（先探索並提出計畫，再編輯）。
- 只需要讀取的工作，選 **Plan**，因為「提示詞不是權限邊界」（S6）。
- 實測遇過：GitHub 沒連好導致複製失敗，失敗的工作階段無法續跑；Duet 還誤報了工作階段狀態（S6）。→ 先在 Claude 設定連好 GitHub，並自己確認狀態。
- 在終端機 Claude Code 中執行 `/remote-control` 後，工作階段需要輸入時，Duet 會顯示「A session on your computer needs you」並提供開啟按鈕（S7）。

## 示範提示詞：唯讀健檢（選 Plan 模式）

```
請在雲端啟動一個 Claude Code 工作階段：
- Repository：【whocare-lab/你的repo】
- Permission：Plan
任務：檢查 README 中的所有連結是否有效、文件目錄是否與實際檔案一致。
只產出問題清單與修正計畫，不要修改任何檔案。
完成後在這個頻道回報：問題數量、每個問題的位置、建議修正。
```

## 示範提示詞：有範圍的修改（選 Accept edits，事後審查）

```
根據你剛才的修正計畫，啟動新的工作階段：
- Permission：Accept edits
- 只修正計畫中第 1～3 項，不要動其他檔案
- 在新分支上進行，不要推送到 main
完成後回報：修改了哪些檔案、diff 摘要、還有哪些項目未處理。
等我看完 diff 再決定是否開 PR。
```

## 示範提示詞：工作階段狀態查核（可複製）

```
列出你目前啟動或監看中的所有 Claude Code 工作階段：
名稱、Repository、Permission 模式、目前狀態、最後一次回報時間。
對每一個「失敗」或「等待輸入」的工作階段，說明原因。
我會自己開啟確認，所以請只報你實際看到的狀態，不確定就寫「不確定」。
```

## 常見坑

- **用提示詞說「不要改檔案」，卻選了 Auto**：權限要用模式控制。
- **相信 Duet 對工作階段的回報**：實測曾誤報（S6）。重要的工作要自己打開確認。
- **以為它能讀你 Claude Code 的本機技能**：讀不到（見 [10](10-skills-plugins.md)）。
