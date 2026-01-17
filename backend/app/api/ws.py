from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter(tags=["ws"])

@router.websocket("/ws/lots/{lot_id}")
async def ws_lot(websocket: WebSocket, lot_id: str):
    await websocket.accept()
    try:
        while True:
            # держим соединение (клиент может слать ping)
            await websocket.receive_text()
    except WebSocketDisconnect:
        return
