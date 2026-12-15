import asyncio

from app.flash_memory import learn_quietly


class TurnLearning:
    def __init__(self):
        self.tasks = set()

    def start(self, model, account, user_text, reply_text):
        task = asyncio.create_task(learn_quietly(model, account, user_text, reply_text))
        self.tasks.add(task)
        task.add_done_callback(self.tasks.discard)
