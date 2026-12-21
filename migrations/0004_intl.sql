-- SPDX-License-Identifier: MIT | 详见 LICENSE
-- v4.0 国际版：访客语言 + 消息自动译文字段
-- 说明：Worker 首次请求时会自动补列，这个文件只是给想在 D1 控制台手动执行的人参考。
ALTER TABLE conversations ADD COLUMN visitor_lang TEXT;
ALTER TABLE messages ADD COLUMN body_tr TEXT;
ALTER TABLE messages ADD COLUMN tr_lang TEXT;
