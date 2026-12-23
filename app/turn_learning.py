import asyncio

from app.flash_memory import learn_quietly
from app.running_turns import is_anything_running

QUIET_SECONDS = 20
MOST_WAITING_TEXTS = 10


class TurnLearning:
    def __init__(self):
        self.tasks = {}
        self.waiting_texts = {}

    def start(self, model, account, user_text, reply_text):
        self.cancel(account)
        learning_place = (account, model["id"])
        waiting = self.waiting_texts.get(learning_place, []) + [user_text]
        self.waiting_texts = {place: texts for place, texts in self.waiting_texts.items() if place[0] != account}
        self.waiting_texts[learning_place] = waiting[-MOST_WAITING_TEXTS:]
        self.tasks[account] = asyncio.create_task(self.learn_after_quiet(model, account, reply_text))

    def cancel(self, account):
        task = self.tasks.pop(account, None)
        if task is not None:
            task.cancel()

    async def learn_after_quiet(self, model, account, reply_text):
        await asyncio.sleep(QUIET_SECONDS)
        while is_anything_running():
            await asyncio.sleep(QUIET_SECONDS)
        learning_place = (account, model["id"])
        user_text = "\n\n".join(self.waiting_texts[learning_place])
        await learn_quietly(model, account, user_text, reply_text)
        self.waiting_texts.pop(learning_place, None)


turn_learning = TurnLearning()
