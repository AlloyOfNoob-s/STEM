function doPost(e) {
	try {
		const body = JSON.parse(
			(e && e.postData && e.postData.contents) || "{}",
		);
        
		const action = body.action;
        switch (action) {
            case "LOGIN":
                
                break;
            default:
                break;
        }
	} catch (err) {
		return jsonResponse({
			ok: false,
			error: err instanceof Error ? err.message : String(err),
		});
	}
}
