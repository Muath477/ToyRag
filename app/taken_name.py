TAKEN_NAME_TEXT = "عندك واحد بنفس الاسم. غيّر الاسم أو عدّل القديم."


class TakenNameError(Exception):
    def __init__(self):
        super().__init__(TAKEN_NAME_TEXT)
