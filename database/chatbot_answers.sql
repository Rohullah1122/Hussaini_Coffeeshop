-- Chatbot questions and answers (Final Project)
-- Run this once on your existing database. It only adds the chatbot table, your other data stays.
-- (the main file hussainis_coffee_mysql.sql has it too, for a fresh install)
--
-- keywords: if the customer's message has one of these words, this answer is used
-- answer:   the reply. words in {curly brackets} are filled in by the server from the database,
--           e.g. {special} becomes today's special from menu_items
-- is_quick: TRUE = shown as a quick question button in the chat
-- the chatbot checks the rows in id order, so the more specific questions come first

USE hussainis_coffee;

DROP TABLE IF EXISTS chatbot_answers;

CREATE TABLE chatbot_answers (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    question        VARCHAR(150) NOT NULL,
    keywords        VARCHAR(255) NOT NULL,      -- comma separated
    answer          TEXT NOT NULL,
    is_quick        BOOLEAN NOT NULL DEFAULT FALSE
);

INSERT INTO chatbot_answers (id, question, keywords, answer, is_quick) VALUES
    (1, 'What are today''s specials?', 'special,specials', 'Today''s special is {special}.', TRUE),
    (2, 'What is the most popular dessert?', 'dessert,sweet,pastry,pastries', 'Our most popular dessert is the {dessert}.', TRUE),
    (3, 'What vegetarian meals do you have?', 'vegetarian,veggie,meatless', 'Our vegetarian options are {vegetarian}.', TRUE),
    (4, 'Do you have gluten-free options?', 'gluten', 'Yes. Our gluten-free options are {glutenfree}.', TRUE),
    (5, 'What do you recommend?', 'recommend,suggest,should i get,popular,best', 'Based on {reason}, we recommend the {recommend}.', TRUE),
    (6, 'What did I order last time?', 'last time,last order,ordered before,previous order,my order', 'Your previous order was {lastorder}.', TRUE),
    (7, 'Do you have vegan options?', 'vegan,dairy,oat milk', 'Every drink can be made with oat milk. Our vegan options are {vegan}.', FALSE),
    (8, 'When are you open?', 'hour,open,close,closing', 'Today ({day}) we''re open {hours}.', FALSE),
    (9, 'Where are you?', 'where,address,location', 'We''re at 123 Main Street, Airdrie, AB.', FALSE),
    (10, 'Hello', 'hello,hi,hey', 'Hi! I''m the Hussaini''s coffee assistant. Ask me about specials, vegetarian or gluten-free options, or your last order.', FALSE);

SELECT id, question, answer FROM chatbot_answers;
