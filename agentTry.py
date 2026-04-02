import asyncio
import agentscope
from agentscope.model import DashScopeChatModel
from agentscope.formatter import DashScopeChatFormatter
from agentscope.message import Msg

MY_API_KEY = "sk-5b0f28f3aaca4fa897d0636b9fc67bad"


async def main():
    print("正在初始化模型...")
    model = DashScopeChatModel(
        model_name="qwen-flash",
        api_key=MY_API_KEY,
        stream=False
    )
    formatter = DashScopeChatFormatter()
    history = []

    while True: 
        ins = input("请输入：")
        history = []
        history.append(Msg(name="User", role="user", content=ins))
        model_input = await formatter.format(history)
        response = await model(messages=model_input)
        answer = response.content[0]["text"]
        token = response.usage  
        print("-" * 20)
        print(f" {answer}")
        print("-" * 20)
        print(f"token: {token.input_tokens + token.output_tokens}")
        history.append(Msg(name="AI", role="assistant", content=answer))


if __name__ == "__main__":
    agentscope.init(project="fix_test", name="run_final", logging_level="INFO")
    asyncio.run(main())