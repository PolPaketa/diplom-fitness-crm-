const API_URL = "http://127.0.0.1:8000";

function MembershipActions({ membership, onUpdated }) {
  function changeStatus(status) {
    fetch(`${API_URL}/memberships/${membership.id}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    })
      .then((res) => res.json())
      .then(() => onUpdated());
  }

  return (
    <div className="membership-actions">
      {membership.status !== "active" && (
        <button
          type="button"
          className="small-action-btn"
          onClick={() => changeStatus("active")}
        >
          Активировать
        </button>
      )}

      {membership.status !== "frozen" && (
        <button
          type="button"
          className="small-action-btn"
          onClick={() => changeStatus("frozen")}
        >
          Заморозить
        </button>
      )}

      {membership.status !== "cancelled" && (
        <button
          type="button"
          className="small-action-btn danger"
          onClick={() => changeStatus("cancelled")}
        >
          Отменить
        </button>
      )}
    </div>
  );
}

export default MembershipActions;