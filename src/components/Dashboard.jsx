import React from 'react'
import D1 from './D1'
import D2 from './D2'
import D3 from './D3'
import D4 from './D4'

const Dashboard = () => {
    return (
        <div>
            <D1 />
            <div className='-mt-8'>
                <D2 />
            </div>
            <div className='-mt-8'>
                <D3 />
            </div>
            <div className='-mt-8'>
                <D4 />
            </div>
        </div>
    )
}

export default Dashboard